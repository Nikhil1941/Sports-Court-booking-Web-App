// court-service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Court } from '../model/court/court-module';

@Injectable({
  providedIn: 'root'
})
export class CourtService {

  private baseUrl = 'http://localhost:8080/api/courts'; // adjust according to your backend API

  constructor(private http: HttpClient) {}

  // Get all courts
  getCourts(): Observable<Court[]> {
    return this.http.get<Court[]>(this.baseUrl);
  }

  // Get a court by ID
  getCourtById(id: number): Observable<Court> {
    return this.http.get<Court>(`${this.baseUrl}/${id}`);
  }

  // Add a new court
  addCourt(court: Court): Observable<Court> {
    return this.http.post<Court>(this.baseUrl, court);
  }

  // Update an existing court
  updateCourt(id: number, court: Court): Observable<Court> {
    return this.http.put<Court>(`${this.baseUrl}/${id}`, court);
  }

  // Delete a court
  deleteCourt(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  // Get courts by location
  getCourtsByLocation(location: string): Observable<Court[]> {
    return this.http.get<Court[]>(`${this.baseUrl}/location/${location}`);
  }

  // Get courts by type
  getCourtsByType(type: string): Observable<Court[]> {
    return this.http.get<Court[]>(`${this.baseUrl}/type/${type}`);
  }

  // Get available courts
  getAvailableCourts(): Observable<Court[]> {
    return this.http.get<Court[]>(`${this.baseUrl}/available`);
  }

  // Get courts by name
  getCourtsByName(courtName: string): Observable<Court[]> {
    return this.http.get<Court[]>(`${this.baseUrl}/name/${courtName}`);
  }

  // Toggle court availability
  toggleCourtAvailability(id: number): Observable<Court> {
    return this.http.patch<Court>(`${this.baseUrl}/${id}/toggle-availability`, {});
  }
}
