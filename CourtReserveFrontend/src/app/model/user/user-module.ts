import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

// user-model.ts
import { Booking } from '../booking/booking-module';

export interface User {
  id: number; // Changed from number to match backend Long
  username: string;
  email: string;
  password: string;

  bookings?: Booking[];  // One user can have many bookings    // One user can write many reviews
}

