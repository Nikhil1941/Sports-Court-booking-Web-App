import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

interface Booking {
  id: string;
  court: {
    name: string;
    type: string;
    image: string;
  };
  date: string;
  formattedDate: string;
  timeSlot: string;
  amount: number;
  paymentMode: string;
  paymentTime: string;
  status: 'confirmed' | 'cancelled' | 'completed';
  bookingDate: string;
}

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mybookings.html',
  styleUrls: ['./mybookings.css']
})
export class MyBookingsComponent {
  bookings: Booking[] = [];
  filteredBookings: Booking[] = [];
  selectedFilter: string = 'all';

  constructor(private router: Router) {
    this.loadBookings();
  }

  loadBookings() {
    // Check if we're in browser environment
    if (typeof window !== 'undefined' && window.localStorage) {
      // Load bookings from localStorage (in a real app, this would come from API)
      const storedBookings = localStorage.getItem('courtBookings');
      if (storedBookings) {
        this.bookings = JSON.parse(storedBookings);
        this.filteredBookings = [...this.bookings];
      } else {
        // Sample bookings for demonstration
        this.bookings = [
          {
            id: 'CR123456789',
            court: {
              name: 'Court A',
              type: 'Tennis',
              image: 'https://media.gettyimages.com/id/1400255587/photo/aerial-view-of-tennis-court.jpg?s=612x612&w=0&k=20&c=fACjARDPcbp_I3LpYQy9q1rKGej75FD0K516808N19A='
            },
            date: '2024-01-15',
            formattedDate: 'Monday, January 15, 2024',
            timeSlot: '10:00 - 11:00',
            amount: 30,
            paymentMode: 'UPI',
            paymentTime: '09:45 AM',
            status: 'confirmed',
            bookingDate: '2024-01-14'
          },
          {
            id: 'CR987654321',
            court: {
              name: 'Court B',
              type: 'Badminton',
              image: 'https://thumbs.dreamstime.com/b/badminton-court-green-floor-standard-master-tournament-118488449.jpg'
            },
            date: '2024-01-16',
            formattedDate: 'Tuesday, January 16, 2024',
            timeSlot: '14:00 - 15:00',
            amount: 25,
            paymentMode: 'Card',
            paymentTime: '13:30 PM',
            status: 'completed',
            bookingDate: '2024-01-15'
          }
        ];
        this.saveBookings();
      }
    } else {
      // Default empty state for server-side rendering
      this.bookings = [];
    }
    this.filteredBookings = [...this.bookings];
  }

  saveBookings() {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem('courtBookings', JSON.stringify(this.bookings));
    }
  }

  setFilter(filter: string) {
    this.selectedFilter = filter;
    if (filter === 'all') {
      this.filteredBookings = [...this.bookings];
    } else {
      this.filteredBookings = this.bookings.filter(booking => booking.status === filter);
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'confirmed':
        return '#10b981'; // Green
      case 'completed':
        return '#3b82f6'; // Blue
      case 'cancelled':
        return '#ef4444'; // Red
      default:
        return '#6b7280'; // Gray
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'confirmed':
        return '✅';
      case 'completed':
        return '🏆';
      case 'cancelled':
        return '❌';
      default:
        return '⏳';
    }
  }

  cancelBooking(booking: Booking) {
    if (booking.status === 'confirmed') {
      const confirmed = confirm(`Are you sure you want to cancel booking ${booking.id}?`);
      if (confirmed) {
        booking.status = 'cancelled';
        this.saveBookings();
        this.setFilter(this.selectedFilter); // Refresh the filtered list
      }
    }
  }

  rescheduleBooking(booking: Booking) {
    if (booking.status === 'confirmed') {
      // Navigate to booking page with pre-filled data
      this.router.navigate(['/user/userbooking'], {
        state: {
          court: booking.court,
          reschedule: true,
          originalBooking: booking
        }
      });
    }
  }

  viewBookingDetails(booking: Booking) {
    // Show detailed booking information
    alert(`Booking Details:\n\nID: ${booking.id}\nCourt: ${booking.court.name} (${booking.court.type})\nDate: ${booking.formattedDate}\nTime: ${booking.timeSlot}\nAmount: $${booking.amount}\nPayment Mode: ${booking.paymentMode}\nPayment Time: ${booking.paymentTime}\nStatus: ${booking.status}`);
  }

  goToHome() {
    this.router.navigate(['/user/home']);
  }

  getTotalBookings(): number {
    return this.bookings.length;
  }

  getConfirmedBookings(): number {
    return this.bookings.filter(b => b.status === 'confirmed').length;
  }

  getCompletedBookings(): number {
    return this.bookings.filter(b => b.status === 'completed').length;
  }

  downloadReceipt(booking: Booking) {
    // Create a comprehensive receipt HTML
    const receiptHTML = this.generateReceiptHTML(booking);
    
    // Create a new window for printing/downloading
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(receiptHTML);
      printWindow.document.close();
      
      // Wait for content to load then trigger print
      printWindow.onload = () => {
        setTimeout(() => {
          printWindow.print();
          // Close the window after printing (optional)
          // printWindow.close();
        }, 250);
      };
    }
  }

  private generateReceiptHTML(booking: Booking): string {
    const currentDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    const currentTime = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Court Booking Receipt - ${booking.id}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #f8f9fa;
            color: #333;
        }
        .receipt-container {
            max-width: 600px;
            margin: 0 auto;
            background: white;
            border-radius: 12px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
            overflow: hidden;
        }
        .receipt-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }
        .receipt-title {
            font-size: 28px;
            font-weight: 700;
            margin: 0 0 8px 0;
        }
        .receipt-subtitle {
            font-size: 16px;
            opacity: 0.9;
            margin: 0;
        }
        .receipt-body {
            padding: 30px;
        }
        .receipt-section {
            margin-bottom: 25px;
            padding-bottom: 20px;
            border-bottom: 1px solid #e9ecef;
        }
        .receipt-section:last-child {
            border-bottom: none;
            margin-bottom: 0;
        }
        .section-title {
            font-size: 18px;
            font-weight: 600;
            color: #667eea;
            margin: 0 0 15px 0;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .info-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8px 0;
            border-bottom: 1px dotted #ddd;
        }
        .info-row:last-child {
            border-bottom: none;
        }
        .info-label {
            font-weight: 500;
            color: #666;
        }
        .info-value {
            font-weight: 600;
            color: #333;
        }
        .court-image {
            width: 100%;
            height: 200px;
            object-fit: cover;
            border-radius: 8px;
            margin-bottom: 15px;
        }
        .status-badge {
            display: inline-block;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .status-confirmed {
            background: #d1fae5;
            color: #065f46;
        }
        .status-completed {
            background: #dbeafe;
            color: #1e40af;
        }
        .status-cancelled {
            background: #fee2e2;
            color: #991b1b;
        }
        .amount-highlight {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 15px;
            border-radius: 8px;
            text-align: center;
            margin-top: 10px;
        }
        .amount-value {
            font-size: 24px;
            font-weight: 700;
        }
        .receipt-footer {
            background: #f8f9fa;
            padding: 20px 30px;
            text-align: center;
            color: #666;
            font-size: 14px;
        }
        .footer-logo {
            font-size: 18px;
            font-weight: 700;
            color: #667eea;
            margin-bottom: 8px;
        }
        @media print {
            body {
                background-color: white;
                padding: 0;
            }
            .receipt-container {
                box-shadow: none;
                border-radius: 0;
            }
        }
    </style>
</head>
<body>
    <div class="receipt-container">
        <!-- Receipt Header -->
        <div class="receipt-header">
            <h1 class="receipt-title">🏸 Court Reserve</h1>
            <p class="receipt-subtitle">Official Booking Receipt</p>
        </div>

        <!-- Receipt Body -->
        <div class="receipt-body">
            <!-- Booking Information -->
            <div class="receipt-section">
                <h2 class="section-title">📋 Booking Information</h2>
                <div class="info-row">
                    <span class="info-label">Booking ID:</span>
                    <span class="info-value">${booking.id}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Booking Date:</span>
                    <span class="info-value">${booking.bookingDate}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Status:</span>
                    <span class="status-badge status-${booking.status}">${booking.status.toUpperCase()}</span>
                </div>
            </div>

            <!-- Court Information -->
            <div class="receipt-section">
                <h2 class="section-title">🏸 Court Details</h2>
                <img src="${booking.court.image}" alt="${booking.court.name}" class="court-image" />
                <div class="info-row">
                    <span class="info-label">Court Name:</span>
                    <span class="info-value">${booking.court.name}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Court Type:</span>
                    <span class="info-value">${booking.court.type}</span>
                </div>
            </div>

            <!-- Booking Schedule -->
            <div class="receipt-section">
                <h2 class="section-title">📅 Booking Schedule</h2>
                <div class="info-row">
                    <span class="info-label">Date:</span>
                    <span class="info-value">${booking.formattedDate}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Time Slot:</span>
                    <span class="info-value">${booking.timeSlot}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Duration:</span>
                    <span class="info-value">1 Hour</span>
                </div>
            </div>

            <!-- Payment Information -->
            <div class="receipt-section">
                <h2 class="section-title">💳 Payment Details</h2>
                <div class="info-row">
                    <span class="info-label">Payment Mode:</span>
                    <span class="info-value">${booking.paymentMode}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Payment Time:</span>
                    <span class="info-value">${booking.paymentTime}</span>
                </div>
                <div class="amount-highlight">
                    <div class="info-label">Total Amount Paid:</div>
                    <div class="amount-value">$${booking.amount}</div>
                </div>
            </div>

            <!-- Receipt Information -->
            <div class="receipt-section">
                <h2 class="section-title">📄 Receipt Details</h2>
                <div class="info-row">
                    <span class="info-label">Receipt Generated:</span>
                    <span class="info-value">${currentDate} at ${currentTime}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Receipt Type:</span>
                    <span class="info-value">Digital Receipt</span>
                </div>
            </div>
        </div>

        <!-- Receipt Footer -->
        <div class="receipt-footer">
            <div class="footer-logo">🏸 Court Reserve</div>
            <p>Thank you for choosing Court Reserve for your sports booking needs!</p>
            <p>For support, contact us at support@courtereserve.com</p>
            <p style="margin-top: 15px; font-size: 12px; color: #999;">
                This is a computer-generated receipt. No signature required.
            </p>
        </div>
    </div>
</body>
</html>`;
  }
}
