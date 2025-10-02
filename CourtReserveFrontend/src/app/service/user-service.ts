// user-service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, timeout, catchError, throwError } from 'rxjs';
import { User } from '../model/user/user-module';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private baseUrl = 'http://localhost:8080/api/users'; // ✅ Must match your backend @RequestMapping

  constructor(private http: HttpClient) {}

  // ✅ Get all users
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.baseUrl);
  }

  // ✅ Get user by ID
  getUserById(id: number): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/${id}`);
  }

  // ✅ Add new user (Registration)
  addUser(user: User): Observable<User> {
    console.log('UserService: Sending POST to', this.baseUrl);
    console.log('UserService: User data', user);
    
    return this.http.post<User>(this.baseUrl, user).pipe(
      timeout(15000), // 15 second timeout
      catchError(error => {
        console.error('UserService addUser error:', error);
        console.error('Error status:', error.status);
        console.error('Error message:', error.message);
        return throwError(() => error);
      })
    );
  }

  // ✅ Update existing user
  updateUser(id: number, user: User): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}/${id}`, user);
  }

  // ✅ Delete user
  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  // ✅ Get bookings for a user
  getUserBookings(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/${id}/bookings`);
  }

  // ✅ Get reviews for a user
  getUserReviews(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/${id}/reviews`);
  }

  // ✅ Get paginated users
  getPaginatedUsers(page: number = 0, size: number = 5): Observable<any> {
    return this.http.get(`${this.baseUrl}/page?page=${page}&size=${size}`);
  }
}
