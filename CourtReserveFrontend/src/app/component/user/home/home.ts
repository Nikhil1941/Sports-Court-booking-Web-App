import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CourtService } from '../../../service/court-service';
import { Court } from '../../../model/court/court-module';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class HomeComponent implements OnInit {
  searchTerm: string = '';
  selectedFilter: string = 'all';
  filteredCourts: Court[] = [];
  courts: Court[] = [];
  loading: boolean = false;
  error: string | null = null;

  constructor(
    private router: Router,
    private courtService: CourtService
  ) {}

  ngOnInit() {
    this.loadCourts();
  }

  loadCourts() {
    this.loading = true;
    this.error = null;
    this.courtService.getCourts().subscribe({
      next: (courts) => {
        // Add compatibility properties for templates
        this.courts = courts.map(court => ({
          ...court,
          name: court.courtName,
          price: court.price || 25,
          image: court.image || this.getDefaultCourtImage(court.type)
        }));
        this.filteredCourts = [...this.courts];
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load courts. Please try again.';
        this.loading = false;
        console.error('Error loading courts:', error);
      }
    });
  }

  scrollToCourts() {
    const courtsSection = document.getElementById('courts-section');
    if (courtsSection) {
      courtsSection.scrollIntoView({ behavior: 'smooth' });
    }
  }


  filterCourts() {
    this.applyFilters();
  }

  setFilter(filter: string) {
    this.selectedFilter = filter;
    this.applyFilters();
  }

  private applyFilters() {
    let filtered = [...this.courts];

    // Apply search filter
    if (this.searchTerm.trim()) {
      filtered = filtered.filter(court =>
        (court.name || court.courtName).toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        court.type.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }

    // Apply type filter
    if (this.selectedFilter !== 'all') {
      filtered = filtered.filter(court =>
        court.type.toLowerCase() === this.selectedFilter.toLowerCase()
      );
    }

    this.filteredCourts = filtered;
  }

  clearFilters() {
    this.searchTerm = '';
    this.selectedFilter = 'all';
    this.filteredCourts = [...this.courts];
  }

  bookCourt(court: Court) {
    console.log('Booking Court:', court);
    this.router.navigate(['/user/userbooking'], { state: { court } });
  }

  logout() {
    this.router.navigate(['/user/userlogin']);
  }

  private getDefaultCourtImage(type: string): string {
    const imageMap: { [key: string]: string } = {
      'Tennis': 'https://media.gettyimages.com/id/1400255587/photo/aerial-view-of-tennis-court.jpg?s=612x612&w=0&k=20&c=fACjARDPcbp_I3LpYQy9q1rKGej75FD0K516808N19A=',
      'Badminton': 'https://thumbs.dreamstime.com/b/badminton-court-green-floor-standard-master-tournament-118488449.jpg',
      'Basketball': 'https://media.gettyimages.com/id/1388729271/photo/aerial-view-of-a-basketball-court.jpg?s=612x612&w=0&k=20&c=dCf9ZEk_RgqahcxZ5OFBrIACC2JHF4fmRr4lHmliW4g=',
      'Volleyball': 'https://img.freepik.com/premium-photo/empty-beach-volleyball-court-city-park-beach-volleyball-courts-available-rent-promotion-sports-lifestyle-availability-mass-sports_259471-3258.jpg?semt=ais_hybrid&w=740&q=80',
      'Snooker': 'https://cdn.pixabay.com/photo/2023/01/09/09/37/snooker-7706965_640.jpg',
      'Squash': 'https://us.123rf.com/450wm/mschwalm/mschwalm1401/mschwalm140100016/25175878-squash-court.jpg?ver=6',
      'Table Tennis': 'https://lkmfloor.com/wp-content/uploads/2023/10/%E4%B8%8B%E8%BD%BD-3.webp',
      'Cricket Nets': 'https://5.imimg.com/data5/SELLER/Default/2025/7/527756832/HG/BN/JM/2312978/cricket-net-500x500.jpg'
    };
    return imageMap[type] || 'https://via.placeholder.com/300x200?text=Court';
  }
}
