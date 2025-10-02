import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookingService } from '../../../service/booking-service';
import { CourtService } from '../../../service/court-service';
import { AuthService } from '../../../service/auth-service';
import { Booking } from '../../../model/booking/booking-module';
import { Court } from '../../../model/court/court-module';
import { User } from '../../../model/user/user-module';

interface TimeSlot {
  start: string;
  end: string;
  price: number;
  available: boolean;
}

@Component({
  selector: 'app-user-booking',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './userbooking.html',
  styleUrls: ['./userbooking.css']
})
export class UserBookingComponent {
  court: Court | null = null;
  currentUser: User | null = null;
  bookingDate: string = '';
  selectedTimeSlot: TimeSlot | null = null;
  loading: boolean = false;
  error: string | null = null;
  
  // Date constraints
  minDate: string;
  maxDate: string;
  
  // Available time slots
  availableTimeSlots: TimeSlot[] = [];
  
  // Existing bookings for the selected date
  existingBookings: Booking[] = [];

  constructor(
    private router: Router,
    private bookingService: BookingService,
    private courtService: CourtService,
    private authService: AuthService
  ) {
    const nav = this.router.getCurrentNavigation();
    this.court = nav?.extras.state?.['court'];
    
    // Get current user from auth service
    this.currentUser = this.authService.getCurrentUser();
    
    // Add compatibility properties for templates
    if (this.court) {
      this.court = {
        ...this.court,
        name: this.court.courtName,
        price: this.court.price || 25,
        image: this.court.image || this.getDefaultCourtImage(this.court.type)
      };
    }
    
    // Set date constraints
    const today = new Date();
    this.minDate = today.toISOString().split('T')[0];
    
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 3); // 3 months in advance
    this.maxDate = maxDate.toISOString().split('T')[0];
    
    this.generateTimeSlots();
  }

  generateTimeSlots() {
    const slots: TimeSlot[] = [];
    const basePrice = this.court?.price || 25;
    
    for (let hour = 6; hour < 22; hour++) {
      const startHour = hour.toString().padStart(2, '0');
      const endHour = (hour + 1).toString().padStart(2, '0');
      
      slots.push({
        start: `${startHour}:00`,
        end: `${endHour}:00`,
        price: basePrice,
        available: true
      });
    }
    
    this.availableTimeSlots = slots;
  }

  onDateChange() {
    this.selectedTimeSlot = null;
    this.loadExistingBookings();
  }

  loadExistingBookings() {
    if (!this.bookingDate || !this.court) return;
    
    this.loading = true;
    this.error = null;
    
    this.bookingService.getBookingsByCourt(this.court.id).subscribe({
      next: (bookings) => {
        // Filter bookings for the selected date
        this.existingBookings = bookings.filter(booking => {
          const bookingDate = new Date(booking.bookingDate).toISOString().split('T')[0];
          return bookingDate === this.bookingDate;
        });
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load existing bookings';
        this.loading = false;
        console.error('Error loading bookings:', error);
      }
    });
  }

  selectTimeSlot(slot: TimeSlot) {
    if (this.isSlotUnavailable(slot)) {
      return;
    }
    this.selectedTimeSlot = slot;
  }

  isSlotUnavailable(slot: TimeSlot): boolean {
    if (!this.bookingDate) return false;
    
    // Check if slot is already booked
    const isBooked = this.existingBookings.some(booking => {
      const startTime = new Date(booking.startTime).toTimeString().slice(0, 5);
      return startTime === slot.start;
    });
    
    if (isBooked) return true;
    
    // Check if it's today and slot is in the past
    const today = new Date().toISOString().split('T')[0];
    if (this.bookingDate === today) {
      const now = new Date();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      
      const slotHour = parseInt(slot.start.split(':')[0]);
      const slotMinute = parseInt(slot.start.split(':')[1]);
      
      // If slot time has passed, mark as unavailable
      if (slotHour < currentHour || (slotHour === currentHour && slotMinute <= currentMinute)) {
        return true;
      }
    }
    
    return false;
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  canProceedToPayment(): boolean {
    return !!(this.bookingDate && this.selectedTimeSlot && !this.isSlotUnavailable(this.selectedTimeSlot));
  }

  getCurrentTime(): string {
    const now = new Date();
    return now.toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }

  makePayment() {
    if (!this.currentUser) {
      this.error = 'Please log in to make a booking.';
      return;
    }

    if (!this.canProceedToPayment() || !this.court) {
      this.error = 'Please select a valid date and time slot.';
      return;
    }

    this.loading = true;
    this.error = null;

    // Create booking object
    const bookingData: Booking = {
      id: 0, // Will be set by backend
      bookingDate: this.bookingDate,
      startTime: `${this.bookingDate}T${this.selectedTimeSlot!.start}:00`,
      endTime: `${this.bookingDate}T${this.selectedTimeSlot!.end}:00`,
      court: this.court,
      user: this.currentUser
    };

    // Create booking first
    this.bookingService.createBooking(bookingData).subscribe({
      next: (booking) => {
        const paymentData = {
          court: this.court,
          date: this.bookingDate,
          timeSlot: this.selectedTimeSlot,
          amount: this.selectedTimeSlot!.price,
          formattedDate: this.formatDate(this.bookingDate),
          bookingTime: `${this.selectedTimeSlot!.start} - ${this.selectedTimeSlot!.end}`,
          bookingId: booking.id,
          booking: booking
        };

        console.log('Proceeding to payment with:', paymentData);
        this.router.navigate(['/user/userpayment'], { state: paymentData });
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to create booking. Please try again.';
        this.loading = false;
        console.error('Booking creation error:', error);
      }
    });
  }

  private generateBookingId(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `CR${timestamp.toString().slice(-6)}${random}`;
  }

  goBack() {
    this.router.navigate(['/user/home']);
  }

  goToHome() {
    this.router.navigate(['/user/home']);
  }

  private getDefaultCourtImage(type: string): string {
    const imageMap: { [key: string]: string } = {
      'Tennis': 'https://media.gettyimages.com/id/1400255587/photo/aerial-view-of-tennis-court.jpg?s=612x612&w=0&k=20&c=fACjARDPcbp_I3LpYQy9q1rKGej75FD0K516808N19A=',
      'Badminton': 'https://thumbs.dreamstime.com/b/badminton-court-green-floor-standard-master-tournament-118488449.jpg',
      'Basketball': 'https://media.gettyimages.com/id/1388729271/photo/aerial-view-of-a-basketball-court.jpg?s=612x612&w=0&k=20&c=dCf9ZEk_RgqahcxZ5OFBrIACC2JHF4fmRr4lHmliW4g=',
      'Volleyball': 'https://img.freepik.com/premium-photo/empty-beach-volleyball-court-city-park-beach-volleyball-courts-available-rent-promotion-sports-lifestyle-availability-mass-sports_259471-3258.jpg?semt=ais_hybrid&w=740&q=80',
      'Snooker': 'https://cdn.pixabay.com/photo/2023/01/09/09/37/snooker-7706965_640.jpg',
      'Squash': 'https://us.123rf.com/450wm/mschwalm/mschwalm1401/mschwalm140100016/25175878-squash-court.jpg?ver=6',
      'Table Tennis': 'https://lkmfloor.com/wp-content/uploads/2023/10/%E4%B8%8B%E8%BD%BD-3.webp',
      'Cricket Nets': 'https://5.imimg.com/data5/SELLER/Default/2025/7/527756832/HG/BN/JM/2312978/cricket-net-500x500.jpg'
    };
    return imageMap[type] || 'https://via.placeholder.com/300x200?text=Court';
  }
}
