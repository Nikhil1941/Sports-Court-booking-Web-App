import { Component, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css']
})
export class ProfileComponent {
  editMode = false;
  profilePic: string | null = null; // Holds profile picture
  
  // Default profile picture as a data URL
  defaultProfilePic = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxjaXJjbGUgY3g9IjUwIiBjeT0iMzUiIHI9IjE1IiBmaWxsPSIjNjY3RUU2Ii8+CjxwYXRoIGQ9Ik0yNSA3NUMzNSA2MCA0MCA0MCA1MCA0MEM2MCA0MCA2NSA2MCA3NSA3NVY4NUgyNVY3NVoiIGZpbGw9IiM2NjdFRTYiLz4KPC9zdmc+';

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  user = {
    username: 'JohnDoe',
    email: 'johndoe@example.com',
    address: '123 Street, City, Country'
  };

  profileForm: any;

  constructor(private fb: FormBuilder) {
    this.profileForm = this.fb.group({
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      address: ['', Validators.required]
    });
  }

  enableEdit() {
    this.editMode = true;
    this.profileForm.patchValue(this.user);
  }

  saveProfile() {
    if (this.profileForm.valid) {
      this.user = { ...this.profileForm.value } as any;
      this.editMode = false;
    }
  }

  cancelEdit() {
    this.editMode = false;
  }

  // Trigger hidden file input
  triggerFileInput() {
    this.fileInput.nativeElement.click();
  }

  // Handle file selection
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.profilePic = e.target.result; // Update profile pic preview
        console.log('Profile picture updated successfully');
      };
      reader.onerror = () => {
        alert('Error reading file. Please try again.');
      };
      reader.readAsDataURL(file);
    }
  }
}
