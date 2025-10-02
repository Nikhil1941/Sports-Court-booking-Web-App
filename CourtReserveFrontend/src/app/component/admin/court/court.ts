import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { CourtService } from '../../../service/court-service';
import { Court } from '../../../model/court/court-module';

@Component({
  selector: 'app-court',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './court.html',
  styleUrls: ['./court.css']
})
export class CourtComponent implements OnInit {
  courts: Court[] = [];
  courtForm: FormGroup;
  editMode = false;
  createMode = false;
  editId: number | null = null;
  suggestions: string[] = [];
  loading = false;
  error: string | null = null;
  editingCourt: Court | null = null;

  constructor(
    private fb: FormBuilder,
    private courtService: CourtService
  ) {
    this.courtForm = this.fb.group({
      courtName: ['', [Validators.required, Validators.minLength(3)]],
      type: ['', [Validators.required, Validators.minLength(3)]],
      location: ['', [Validators.required, Validators.minLength(3)]],
      available: [true],
      price: [25, [Validators.required, Validators.min(1)]],
      image: ['']
    });
  }

  ngOnInit() {
    this.loadCourts();
  }

  loadCourts() {
    this.loading = true;
    this.error = null;
    this.courtService.getCourts().subscribe({
      next: (courts) => {
        this.courts = courts;
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load courts. Please try again.';
        this.loading = false;
        console.error('Error loading courts:', error);
      }
    });
  }

  newCourt() {
    this.createMode = true;
    this.editMode = false;
    this.editingCourt = null;
    this.courtForm.reset();
    this.courtForm.patchValue({ 
      available: true,
      price: 25
    });
  }

  addCourt() {
    // Mark all fields as touched to show validation errors
    Object.keys(this.courtForm.controls).forEach(key => {
      this.courtForm.get(key)?.markAsTouched();
    });

    if (this.courtForm.valid) {
      this.loading = true;
      this.error = null;
      
      const courtData: Court = {
        id: 0, // Will be set by backend
        courtName: this.courtForm.value.courtName,
        type: this.courtForm.value.type,
        location: this.courtForm.value.location,
        available: this.courtForm.value.available,
        price: this.courtForm.value.price,
        image: this.courtForm.value.image || this.getDefaultCourtImage(this.courtForm.value.type)
      };

      this.courtService.addCourt(courtData).subscribe({
        next: (newCourt) => {
          this.courts.push(newCourt);
          this.cancelAction();
          this.loading = false;
        },
        error: (error) => {
          this.error = 'Failed to create court. Please try again.';
          this.loading = false;
          console.error('Error creating court:', error);
        }
      });
    } else {
      this.error = 'Please fill in all required fields correctly.';
    }
  }

  editCourt(court: Court) {
    this.editMode = true;
    this.createMode = false;
    this.editingCourt = court;
    this.editId = court.id;
    this.courtForm.patchValue({
      courtName: court.courtName,
      type: court.type,
      location: court.location,
      available: court.available,
      price: court.price || 25,
      image: court.image || ''
    });
  }

  updateCourt() {
    if (this.courtForm.valid && this.editId !== null) {
      this.loading = true;
      this.error = null;
      
      const courtData: Court = {
        id: this.editId,
        courtName: this.courtForm.value.courtName,
        type: this.courtForm.value.type,
        location: this.courtForm.value.location,
        available: this.courtForm.value.available,
        price: this.courtForm.value.price,
        image: this.courtForm.value.image || this.getDefaultCourtImage(this.courtForm.value.type)
      };

      this.courtService.updateCourt(this.editId, courtData).subscribe({
        next: (updatedCourt) => {
          const index = this.courts.findIndex(c => c.id === this.editId);
          if (index !== -1) {
            this.courts[index] = updatedCourt;
          }
          this.cancelAction();
          this.loading = false;
        },
        error: (error) => {
          this.error = 'Failed to update court. Please try again.';
          this.loading = false;
          console.error('Error updating court:', error);
        }
      });
    }
  }

  deleteCourt(court: Court) {
    if (confirm(`Are you sure you want to delete court "${court.courtName}"?`)) {
      this.loading = true;
      this.error = null;
      
      this.courtService.deleteCourt(court.id).subscribe({
        next: () => {
          this.courts = this.courts.filter(c => c.id !== court.id);
          this.loading = false;
        },
        error: (error) => {
          this.error = 'Failed to delete court. Please try again.';
          this.loading = false;
          console.error('Error deleting court:', error);
        }
      });
    }
  }

  toggleAvailability(court: Court) {
    this.loading = true;
    this.error = null;
    
    this.courtService.toggleCourtAvailability(court.id).subscribe({
      next: (updatedCourt) => {
        const index = this.courts.findIndex(c => c.id === court.id);
        if (index !== -1) {
          this.courts[index] = updatedCourt;
        }
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to toggle court availability. Please try again.';
        this.loading = false;
        console.error('Error toggling court availability:', error);
      }
    });
  }

  cancelAction() {
    this.createMode = false;
    this.editMode = false;
    this.editId = null;
    this.editingCourt = null;
    this.suggestions = [];
    this.courtForm.reset();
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
