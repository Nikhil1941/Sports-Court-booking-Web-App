import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BookingService } from '../../../service/booking-service';
import { CourtService } from '../../../service/court-service';
import { UserService } from '../../../service/user-service';
import { Booking } from '../../../model/booking/booking-module';
import { Court } from '../../../model/court/court-module';
import { User } from '../../../model/user/user-module';

@Component({
  selector: 'app-booking-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './booking.html',
  styleUrls: ['./booking.css']
})
export class BookingComponent implements OnInit {
  bookings: Booking[] = [];
  courts: Court[] = [];
  users: User[] = [];
  
  editMode: boolean = false;
  createMode: boolean = false;
  showAddBookingForm: boolean = false;
  selectedBookingId: number | null = null;
  bookingForm: FormGroup;
  loading = false;
  error: string | null = null;
  editingBooking: Booking | null = null;

  constructor(
    private fb: FormBuilder,
    private bookingService: BookingService,
    private courtService: CourtService,
    private userService: UserService
  ) {
    this.bookingForm = this.fb.group({
      courtId: ['', Validators.required],
      userId: ['', Validators.required],
      bookingDate: ['', Validators.required],
      startTime: ['', Validators.required],
      endTime: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.loadBookings();
    this.loadCourts();
    this.loadUsers();
  }

  loadBookings() {
    this.loading = true;
    this.error = null;
    this.bookingService.getAllBookings().subscribe({
      next: (bookings) => {
        this.bookings = bookings;
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load bookings. Please try again.';
        this.loading = false;
        console.error('Error loading bookings:', error);
      }
    });
  }

  loadCourts() {
    this.courtService.getCourts().subscribe({
      next: (courts) => {
        this.courts = courts;
      },
      error: (error) => {
        console.error('Error loading courts:', error);
      }
    });
  }

  loadUsers() {
    this.userService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
      },
      error: (error) => {
        console.error('Error loading users:', error);
      }
    });
  }

  // Open form to create new booking
  newBooking() {
    this.createMode = true;
    this.editMode = false;
    this.editingBooking = null;
    this.selectedBookingId = null;
    this.bookingForm.reset();
  }

  // Save new booking
  addBooking() {
    // Mark all fields as touched to show validation errors
    Object.keys(this.bookingForm.controls).forEach(key => {
      this.bookingForm.get(key)?.markAsTouched();
    });

    if (this.bookingForm.valid) {
      this.loading = true;
      this.error = null;
      
      const selectedCourt = this.courts.find(c => c.id === this.bookingForm.value.courtId);
      const selectedUser = this.users.find(u => u.id === this.bookingForm.value.userId);
      
      const bookingData: Booking = {
        id: 0, // Will be set by backend
        bookingDate: this.bookingForm.value.bookingDate,
        startTime: this.bookingForm.value.startTime,
        endTime: this.bookingForm.value.endTime,
        court: selectedCourt,
        user: selectedUser
      };

      this.bookingService.createBooking(bookingData).subscribe({
        next: (newBooking) => {
          this.bookings.push(newBooking);
          this.cancelAction();
          this.loading = false;
        },
        error: (error) => {
          this.error = 'Failed to create booking. Please try again.';
          this.loading = false;
          console.error('Error creating booking:', error);
        }
      });
    } else {
      this.error = 'Please fill in all required fields correctly.';
    }
  }

  // Populate form with booking data for editing
  editBooking(booking: Booking) {
    this.editMode = true;
    this.createMode = false;
    this.editingBooking = booking;
    this.selectedBookingId = booking.id;
    this.bookingForm.patchValue({
      courtId: booking.court?.id || '',
      userId: booking.user?.id || '',
      bookingDate: booking.bookingDate,
      startTime: booking.startTime,
      endTime: booking.endTime
    });
  }

  // Save updated booking
  updateBooking() {
    if (this.bookingForm.valid && this.selectedBookingId !== null) {
      this.loading = true;
      this.error = null;
      
      const selectedCourt = this.courts.find(c => c.id === this.bookingForm.value.courtId);
      const selectedUser = this.users.find(u => u.id === this.bookingForm.value.userId);
      
      const bookingData: Booking = {
        id: this.selectedBookingId,
        bookingDate: this.bookingForm.value.bookingDate,
        startTime: this.bookingForm.value.startTime,
        endTime: this.bookingForm.value.endTime,
        court: selectedCourt,
        user: selectedUser
      };

      // Note: Backend doesn't have update booking endpoint, so we'll delete and recreate
      this.bookingService.deleteBooking(this.selectedBookingId).subscribe({
        next: () => {
          this.bookingService.createBooking(bookingData).subscribe({
            next: (updatedBooking) => {
              const index = this.bookings.findIndex(b => b.id === this.selectedBookingId);
              if (index !== -1) {
                this.bookings[index] = updatedBooking;
              }
              this.cancelAction();
              this.loading = false;
            },
            error: (error) => {
              this.error = 'Failed to update booking. Please try again.';
              this.loading = false;
              console.error('Error updating booking:', error);
            }
          });
        },
        error: (error) => {
          this.error = 'Failed to update booking. Please try again.';
          this.loading = false;
          console.error('Error deleting booking for update:', error);
        }
      });
    }
  }

  // Cancel both create & edit
  cancelAction() {
    this.editMode = false;
    this.createMode = false;
    this.editingBooking = null;
    this.selectedBookingId = null;
    this.bookingForm.reset();
  }

  // Delete booking
  deleteBooking(booking: Booking) {
    if (confirm(`Are you sure you want to delete this booking?`)) {
      this.loading = true;
      this.error = null;
      
      this.bookingService.deleteBooking(booking.id).subscribe({
        next: () => {
          this.bookings = this.bookings.filter(b => b.id !== booking.id);
          this.loading = false;
        },
        error: (error) => {
          this.error = 'Failed to delete booking. Please try again.';
          this.loading = false;
          console.error('Error deleting booking:', error);
        }
      });
    }
  }

  // Cancel add booking form
  cancelAddBooking() {
    this.showAddBookingForm = false;
    this.bookingForm.reset();
  }

  // Helper methods
  getCourtName(courtId: number): string {
    const court = this.courts.find(c => c.id === courtId);
    return court ? court.courtName : 'Unknown Court';
  }

  getUserName(userId: number): string {
    const user = this.users.find(u => u.id === userId);
    return user ? user.username : 'Unknown User';
  }

  formatDateTime(dateTime: string): string {
    return new Date(dateTime).toLocaleString();
  }
}


