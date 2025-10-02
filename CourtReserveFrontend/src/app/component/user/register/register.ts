import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../../service/user-service';
import { User } from '../../../model/user/user-module';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class RegisterComponent {
  registerForm: FormGroup;
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  isLoading: boolean = false;
  error: string | null = null;

  constructor(
    private fb: FormBuilder, 
    private router: Router,
    private userService: UserService
  ) {
    this.registerForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
      agreeToTerms: [false, Validators.requiredTrue]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      return { passwordMismatch: true };
    }
    return null;
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  getPasswordStrength(): string {
    const password = this.registerForm.get('password')?.value || '';
    
    if (password.length < 6) return 'weak';
    if (password.length < 8) return 'fair';
    if (password.length < 10) return 'good';
    return 'strong';
  }

  getPasswordStrengthText(): string {
    const strength = this.getPasswordStrength();
    const strengthTexts = {
      weak: 'Weak',
      fair: 'Fair', 
      good: 'Good',
      strong: 'Strong'
    };
    return strengthTexts[strength as keyof typeof strengthTexts] || 'Weak';
  }

  onRegister() {
    console.log('Form valid:', this.registerForm.valid);
    console.log('Form values:', this.registerForm.value);
    console.log('Form errors:', this.registerForm.errors);
    
    // Mark all fields as touched to show validation errors
    Object.keys(this.registerForm.controls).forEach(key => {
      this.registerForm.get(key)?.markAsTouched();
    });
    
    if (this.registerForm.valid) {
      this.isLoading = true;
      this.error = null;
      
      const { username, email, password } = this.registerForm.value;
      
      const newUser: User = {
        id: 0, // Will be set by backend
        username,
        email,
        password
      };
      
      console.log('Sending user data:', newUser);
      
      this.userService.addUser(newUser).subscribe({
        next: (user) => {
          console.log('User Registered Successfully:', user);
          this.isLoading = false;
          alert('Registration successful! Please login.');
          this.router.navigate(['/user/userlogin']);
        },
        error: (error) => {
          console.error('Full error object:', error);
          this.isLoading = false;
          
          // Handle different types of errors
          if (error.name === 'TimeoutError' || error.message?.includes('timeout')) {
            this.error = 'Request timed out. Please check if the backend server is running on port 8080.';
          } else if (error.status === 0) {
            this.error = 'Cannot connect to server. Please make sure the backend is running on port 8080.';
          } else if (error.status === 500) {
            this.error = 'Server error. Please try again later.';
          } else if (error.status === 400) {
            this.error = 'Invalid data. Please check your input.';
          } else {
            this.error = error.message || 'Registration failed. Please try again.';
          }
        }
      });
    } else {
      this.error = 'Please fill all required fields correctly.';
      console.log('Form is invalid');
    }
  }

  goToLogin() {
    this.router.navigate(['/user/userlogin']);
  }
}
