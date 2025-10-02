import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../../service/user-service';
import { User } from '../../../model/user/user-module';

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user.html',
  styleUrls: ['./user.css']
})
export class UserComponent implements OnInit {
  userForm: FormGroup;
  users: User[] = [];
  loading = false;
  error: string | null = null;
  editingUser: User | null = null;

  constructor(
    private fb: FormBuilder,
    private userService: UserService
  ) {
    this.userForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading = true;
    this.error = null;
    this.userService.getUsers().subscribe({
      next: (users: User[]) => {
        this.users = users;
        this.loading = false;
      },
      error: (error: any) => {
        this.error = 'Failed to load users. Please try again.';
        this.loading = false;
        console.error('Error loading users:', error);
      }
    });
  }

  onAddUser() {
    // Mark all fields as touched to show validation errors
    Object.keys(this.userForm.controls).forEach(key => {
      this.userForm.get(key)?.markAsTouched();
    });

    if (this.userForm.valid) {
      this.loading = true;
      this.error = null;
      
      const userData: User = {
        id: 0, // Will be set by backend
        username: this.userForm.value.username,
        email: this.userForm.value.email,
        password: this.userForm.value.password
      };

      if (this.editingUser) {
        // Update existing user
        userData.id = this.editingUser.id;
        this.userService.updateUser(this.editingUser.id, userData).subscribe({
          next: (updatedUser: User) => {
            const index = this.users.findIndex(u => u.id === this.editingUser!.id);
            if (index !== -1) {
              this.users[index] = updatedUser;
            }
            this.resetForm();
            this.loading = false;
          },
          error: (error: any) => {
            this.error = 'Failed to update user. Please try again.';
            this.loading = false;
            console.error('Error updating user:', error);
          }
        });
      } else {
        // Create new user
        this.userService.addUser(userData).subscribe({
          next: (newUser: User) => {
            this.users.push(newUser);
            this.resetForm();
            this.loading = false;
          },
          error: (error: any) => {
            this.error = 'Failed to create user. Please try again.';
            this.loading = false;
            console.error('Error creating user:', error);
          }
        });
      }
    } else {
      this.error = 'Please fill in all required fields correctly.';
    }
  }

  onEditUser(user: User) {
    this.editingUser = user;
    this.userForm.setValue({
      username: user.username,
      email: user.email,
      password: '' // Don't pre-fill password for security
    });
  }

  onDeleteUser(user: User) {
    if (confirm(`Are you sure you want to delete user "${user.username}"?`)) {
      this.loading = true;
      this.error = null;
      
      this.userService.deleteUser(user.id).subscribe({
        next: () => {
          this.users = this.users.filter(u => u.id !== user.id);
          this.loading = false;
        },
        error: (error: any) => {
          this.error = 'Failed to delete user. Please try again.';
          this.loading = false;
          console.error('Error deleting user:', error);
        }
      });
    }
  }

  resetForm() {
    this.userForm.reset();
    this.editingUser = null;
  }

  cancelEdit() {
    this.resetForm();
  }
}
