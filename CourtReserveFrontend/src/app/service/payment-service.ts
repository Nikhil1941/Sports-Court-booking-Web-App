// payment-service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Payment } from '../model/payment/payment-module';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {

  private baseUrl = 'http://localhost:8080/api/payments'; // adjust according to your backend API

  constructor(private http: HttpClient) {}

  // Get all payments
  getPayments(): Observable<Payment[]> {
    return this.http.get<Payment[]>(this.baseUrl);
  }

  // Get a payment by ID
  getPaymentById(id: number): Observable<Payment> {
    return this.http.get<Payment>(`${this.baseUrl}/${id}`);
  }

  // Get a payment by transactionId
  getPaymentByTransactionId(txnId: string): Observable<Payment> {
    return this.http.get<Payment>(`${this.baseUrl}/transaction/${txnId}`);
  }

  // Add a new payment
  addPayment(payment: Payment): Observable<Payment> {
    return this.http.post<Payment>(this.baseUrl, payment);
  }

  // Update an existing payment
  updatePayment(id: number, payment: Payment): Observable<Payment> {
    return this.http.put<Payment>(`${this.baseUrl}/${id}`, payment);
  }

  // Delete a payment
  deletePayment(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  // Count payments by status
  countPaymentsByStatus(status: string): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/status/${status}/count`);
  }
}
