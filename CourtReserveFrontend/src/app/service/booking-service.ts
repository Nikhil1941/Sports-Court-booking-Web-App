import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Booking } from '../model/booking/booking-module'; // adjust path if needed

@Injectable({
  providedIn: 'root'
})
export class BookingService {

  private apiUrl = 'http://localhost:8080/api/bookings'; // backend endpoint

  constructor(private http: HttpClient) {}

  // ✅ Get all bookings
  getAllBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(this.apiUrl);
  }

  // ✅ Get booking by ID
  getBookingById(id: number): Observable<Booking> {
    return this.http.get<Booking>(`${this.apiUrl}/${id}`);
  }

  // ✅ Get bookings by User ID
  getBookingsByUser(userId: number): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.apiUrl}/user/${userId}`);
  }

  // ✅ Get bookings by Court ID
  getBookingsByCourt(courtId: number): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.apiUrl}/court/${courtId}`);
  }

  // ✅ Check if a court is available
  checkAvailability(courtId: number, start: string, end: string): Observable<boolean> {
    return this.http.get<boolean>(
      `${this.apiUrl}/availability?courtId=${courtId}&start=${start}&end=${end}`
    );
  }

  // ✅ Create new booking
  createBooking(booking: Booking): Observable<Booking> {
    return this.http.post<Booking>(this.apiUrl, booking);
  }

  // ✅ Delete booking
  deleteBooking(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
