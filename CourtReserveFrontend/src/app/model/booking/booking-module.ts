
import { Court } from "../court/court-module";
import { User } from "../user/user-module";
import { Payment } from "../payment/payment-module";


export interface Booking {
  id: number; // Changed from number to match backend Long
  bookingDate: string;   // ISO string from backend (LocalDateTime)
  startTime: string;     // ISO string from backend
  endTime: string;       // ISO string from backend
  court: Court | undefined;          // Many bookings → one court
  user: User | undefined;            // Many bookings → one user
  payment?: Payment | undefined;     // Optional (since not all bookings may have payment)
}
