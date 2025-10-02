
import { Booking } from '../booking/booking-module';


export interface Court {
  id: number; // Changed from number to match backend Long
  courtName: string;
  name?: string; // Alias for courtName for compatibility
  location: string;
  type: string;       // Tennis, Badminton, Football, etc.
  available: boolean;
  price?: number;     // Price per hour
  image?: string;     // Court image URL

  bookings?: Booking[];   // One court can have many bookings     // One court can have many reviews
}
