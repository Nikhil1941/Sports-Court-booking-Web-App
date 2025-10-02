
// payment-model.ts
import { Booking } from '../booking/booking-module';

export interface Payment {
  id: number; // Changed from number to match backend Long
  transactionId: string;
  paymentMode: string; // UPI, Card, NetBanking
  status: string;      // SUCCESS, FAILED, PENDING
  amount: number; // Changed from number to match backend Double
  booking?: Booking;   // One payment is linked to one booking
}

