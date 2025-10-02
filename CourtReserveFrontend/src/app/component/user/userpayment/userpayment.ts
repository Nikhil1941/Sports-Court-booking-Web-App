import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './userpayment.html',
  styleUrls: ['./userpayment.css']
})
export class UserPaymentComponent {
  court: any;
  bookingDate: string = '';
  bookingTime: string = '';
  formattedDate: string = '';
  bookingId: string = '';
  amount: number = 0;
  paymentMode: string = '';
  upiId: string = '';
  cardNumber: string = '';
  cardExpiry: string = '';
  cardCvv: string = '';
  currentTime: string = '';

  constructor(private router: Router) {
    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras.state;
    if (state) {
      this.court = state['court'];
      this.bookingDate = state['date'];
      this.bookingTime = state['bookingTime'];
      this.formattedDate = state['formattedDate'];
      this.bookingId = state['bookingId'];
      this.amount = state['amount'];
    }
    
    this.currentTime = this.getCurrentTime();
  }

  getCurrentTime(): string {
    const now = new Date();
    return now.toLocaleTimeString('en-US', { 
      hour12: true, 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }

  proceedPayment() {
    if (!this.paymentMode) {
      alert('Please select a payment mode');
      return;
    }
    
    if (this.paymentMode === 'UPI' && !this.upiId) {
      alert('Please enter UPI ID');
      return;
    }
    
    if (this.paymentMode === 'Card' && (!this.cardNumber || !this.cardExpiry || !this.cardCvv)) {
      alert('Please enter complete card details');
      return;
    }

    const paymentData = {
      court: this.court,
      bookingDate: this.bookingDate,
      bookingTime: this.bookingTime,
      formattedDate: this.formattedDate,
      bookingId: this.bookingId,
      amount: this.amount,
      paymentMode: this.paymentMode,
      paymentTime: this.currentTime
    };

    console.log('Processing payment with:', paymentData);
    
    // Store booking data in localStorage
    this.storeBookingData(paymentData);

    // Simulate redirect to payment gateway
    alert(`Redirecting to Payment Gateway...\nMode: ${this.paymentMode}`);
    this.router.navigate(['/user/mybookings']);
  }

  canProceedPayment(): boolean {
    if (!this.paymentMode) return false;
    
    if (this.paymentMode === 'UPI') {
      return !!this.upiId;
    }
    
    if (this.paymentMode === 'Card') {
      return !!(this.cardNumber && this.cardExpiry && this.cardCvv);
    }
    
    return false;
  }

  goBack() {
    this.router.navigate(['/user/userbooking'], { 
      state: { 
        court: this.court,
        date: this.bookingDate,
        timeSlot: { start: this.bookingTime.split(' - ')[0], end: this.bookingTime.split(' - ')[1] }
      } 
    });
  }

  private storeBookingData(paymentData: any) {
    if (typeof window !== 'undefined' && window.localStorage) {
      // Create booking object
      const booking = {
        id: paymentData.bookingId,
        court: paymentData.court,
        date: paymentData.bookingDate,
        formattedDate: paymentData.formattedDate,
        timeSlot: paymentData.bookingTime,
        amount: paymentData.amount,
        paymentMode: paymentData.paymentMode,
        paymentTime: paymentData.paymentTime,
        status: 'confirmed',
        bookingDate: new Date().toISOString().split('T')[0]
      };

      // Get existing bookings from localStorage
      let bookings = [];
      const storedBookings = localStorage.getItem('courtBookings');
      if (storedBookings) {
        bookings = JSON.parse(storedBookings);
      }

      // Add new booking
      bookings.unshift(booking); // Add to beginning of array

      // Save back to localStorage
      localStorage.setItem('courtBookings', JSON.stringify(bookings));

      console.log('Booking stored successfully:', booking);
    }
  }
}
