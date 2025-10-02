import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../service/auth-service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent {
  isMobileMenuOpen: boolean = false;
  currentRoute: string = '';
  isLoggedIn: boolean = false;
  isAdmin: boolean = false;

  constructor(private router: Router, private authService: AuthService) {
    // Track current route
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.currentRoute = event.url;
        this.updateAuthStatus();
      });
  }

  private updateAuthStatus() {
    // Simple logic to determine if user is logged in and if they're admin
    // In a real app, this would come from an auth service
    this.isLoggedIn = !this.currentRoute.includes('/userlogin') && 
                     !this.currentRoute.includes('/register') && 
                     !this.currentRoute.includes('/admin/login');
    
    this.isAdmin = this.currentRoute.includes('/admin/') && 
                   !this.currentRoute.includes('/admin/login');
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  scrollToCourts() {
    // If we're on the home page, scroll to courts section
    if (this.currentRoute === '/user/home') {
      const courtsSection = document.getElementById('courts-section');
      if (courtsSection) {
        courtsSection.scrollIntoView({ behavior: 'smooth' });
      }
    }
    // If we're not on home page, navigate to home first
    else {
      this.router.navigate(['/user/home']).then(() => {
        // Wait for navigation to complete, then scroll
        setTimeout(() => {
          const courtsSection = document.getElementById('courts-section');
          if (courtsSection) {
            courtsSection.scrollIntoView({ behavior: 'smooth' });
          }
        }, 100);
      });
    }
  }

  logout() {
    // Call auth service to logout
    this.authService.logout();
    
    // Redirect based on current context
    if (this.isAdmin) {
      this.router.navigate(['/admin/login']);
    } else {
      this.router.navigate(['/user/userlogin']);
    }
  }

  goToAdminLogin() {
    this.router.navigate(['/admin/login']);
  }

  goToUserLogin() {
    this.router.navigate(['/user/userlogin']);
  }
}
