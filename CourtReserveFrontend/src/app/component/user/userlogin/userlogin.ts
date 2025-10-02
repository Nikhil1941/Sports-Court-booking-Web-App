import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../../service/user-service';
import { AuthService } from '../../../service/auth-service';
import { User } from '../../../model/user/user-module';

@Component({
  selector: 'app-user-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './userlogin.html',
  styleUrls: ['./userlogin.css']
})
export class UserLoginComponent implements OnInit {
  loginForm!: FormGroup;
  showPassword: boolean = false;
  isLoading: boolean = false;
  error: string | null = null;

  constructor(
    private fb: FormBuilder, 
    private router: Router,
    private userService: UserService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      rememberMe: [false]
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onLogin() {
    // Mark all fields as touched to show validation errors
    Object.keys(this.loginForm.controls).forEach(key => {
      this.loginForm.get(key)?.markAsTouched();
    });

    if (this.loginForm.valid) {
      this.isLoading = true;
      this.error = null;
      
      const { email, password } = this.loginForm.value;
      
      // Get user by email to verify credentials
      this.userService.getUsers().subscribe({
        next: (users) => {
          const user = users.find(u => u.email === email && u.password === password);
          if (user) {
            console.log('User Logged In:', user);
            // Use auth service to handle login
            this.authService.login(user);
            this.router.navigate(['/user/home']);
          } else {
            this.error = 'Invalid email or password. Please check your credentials.';
          }
          this.isLoading = false;
        },
        error: (error) => {
          this.error = 'Login failed. Please check your connection and try again.';
          this.isLoading = false;
          console.error('Login error:', error);
        }
      });
    } else {
      this.error = 'Please fill in all required fields correctly.';
    }
  }

  goToRegister() {
    this.router.navigate(['/user/register']);
  }
}
