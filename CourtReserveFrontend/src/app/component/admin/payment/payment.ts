import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PaymentService } from '../../../service/payment-service';
import { BookingService } from '../../../service/booking-service';
import { Payment } from '../../../model/payment/payment-module';
import { Booking } from '../../../model/booking/booking-module';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './payment.html',
  styleUrls: ['./payment.css']
})
export class PaymentComponent implements OnInit {
  payments: Payment[] = [];
  bookings: Booking[] = [];
  
  paymentForm: FormGroup;
  loading = false;
  error: string | null = null;
  editingPayment: Payment | null = null;
  editMode = false;
  createMode = false;

  constructor(
    private fb: FormBuilder,
    private paymentService: PaymentService,
    private bookingService: BookingService
  ) {
    this.paymentForm = this.fb.group({
      transactionId: ['', [Validators.required, Validators.minLength(3)]],
      paymentMode: ['', Validators.required],
      status: ['PENDING', Validators.required],
      amount: ['', [Validators.required, Validators.min(0.01)]],
      bookingId: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.loadPayments();
    this.loadBookings();
  }

  loadPayments() {
    this.loading = true;
    this.error = null;
    this.paymentService.getPayments().subscribe({
      next: (payments) => {
        this.payments = payments;
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load payments. Please try again.';
        this.loading = false;
        console.error('Error loading payments:', error);
      }
    });
  }

  loadBookings() {
    this.bookingService.getAllBookings().subscribe({
      next: (bookings) => {
        this.bookings = bookings;
      },
      error: (error) => {
        console.error('Error loading bookings:', error);
      }
    });
  }

  newPayment() {
    this.createMode = true;
    this.editMode = false;
    this.editingPayment = null;
    this.paymentForm.reset();
    this.paymentForm.patchValue({ status: 'PENDING' });
  }

  addPayment() {
    if (this.paymentForm.valid) {
      this.loading = true;
      this.error = null;
      
      const selectedBooking = this.bookings.find(b => b.id === this.paymentForm.value.bookingId);
      
      const paymentData: Payment = {
        id: 0, // Will be set by backend
        transactionId: this.paymentForm.value.transactionId,
        paymentMode: this.paymentForm.value.paymentMode,
        status: this.paymentForm.value.status,
        amount: this.paymentForm.value.amount,
        booking: selectedBooking
      };

      this.paymentService.addPayment(paymentData).subscribe({
        next: (newPayment) => {
          this.payments.push(newPayment);
          this.cancelAction();
          this.loading = false;
        },
        error: (error) => {
          this.error = 'Failed to create payment. Please try again.';
          this.loading = false;
          console.error('Error creating payment:', error);
        }
      });
    }
  }

  editPayment(payment: Payment) {
    this.editMode = true;
    this.createMode = false;
    this.editingPayment = payment;
    this.paymentForm.patchValue({
      transactionId: payment.transactionId,
      paymentMode: payment.paymentMode,
      status: payment.status,
      amount: payment.amount,
      bookingId: payment.booking?.id || ''
    });
  }

  updatePayment() {
    if (this.paymentForm.valid && this.editingPayment) {
      this.loading = true;
      this.error = null;
      
      const selectedBooking = this.bookings.find(b => b.id === this.paymentForm.value.bookingId);
      
      const paymentData: Payment = {
        id: this.editingPayment.id,
        transactionId: this.paymentForm.value.transactionId,
        paymentMode: this.paymentForm.value.paymentMode,
        status: this.paymentForm.value.status,
        amount: this.paymentForm.value.amount,
        booking: selectedBooking
      };

      this.paymentService.updatePayment(this.editingPayment.id, paymentData).subscribe({
        next: (updatedPayment) => {
          const index = this.payments.findIndex(p => p.id === this.editingPayment!.id);
          if (index !== -1) {
            this.payments[index] = updatedPayment;
          }
          this.cancelAction();
          this.loading = false;
        },
        error: (error) => {
          this.error = 'Failed to update payment. Please try again.';
          this.loading = false;
          console.error('Error updating payment:', error);
        }
      });
    }
  }

  deletePayment(payment: Payment) {
    if (confirm(`Are you sure you want to delete payment "${payment.transactionId}"?`)) {
      this.loading = true;
      this.error = null;
      
      this.paymentService.deletePayment(payment.id).subscribe({
        next: () => {
          this.payments = this.payments.filter(p => p.id !== payment.id);
          this.loading = false;
        },
        error: (error) => {
          this.error = 'Failed to delete payment. Please try again.';
          this.loading = false;
          console.error('Error deleting payment:', error);
        }
      });
    }
  }

  cancelAction() {
    this.createMode = false;
    this.editMode = false;
    this.editingPayment = null;
    this.paymentForm.reset();
  }

  getBookingInfo(bookingId: number): string {
    const booking = this.bookings.find(b => b.id === bookingId);
    if (booking) {
      return `Court: ${booking.court?.courtName || 'Unknown'} - User: ${booking.user?.username || 'Unknown'}`;
    }
    return 'Unknown Booking';
  }

  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'success': return 'status-success';
      case 'failed': return 'status-failed';
      case 'pending': return 'status-pending';
      default: return 'status-unknown';
    }
  }
}
