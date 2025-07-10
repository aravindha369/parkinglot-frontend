import { Component, Input, OnInit } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';
import { LayoutService } from '../services/layout.service';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
})
export class NavbarComponent implements OnInit {
  isLoggedIn = false;
  isAdmin = false;
  username: string | null = null;
  @Input() isRegisterOpen: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private layoutService: LayoutService
  ) {}

  ngOnInit(): void {
    this.updateUserStatus();
  }

  updateUserStatus(): void {
    this.isLoggedIn = this.authService.isLoggedIn();
    this.isAdmin = this.authService.isAdmin();

    if (this.isLoggedIn) {
      const token = this.authService.getToken();
      if (token) {
        try {
          const decoded: any = JSON.parse(atob(token.split('.')[1]));
          this.username = decoded.sub || null;
        } catch (err) {
          console.error('Token decode error:', err);
          this.username = null;
        }
      }
    } else {
      this.username = null;
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  registerNewUser(): void {
    this.layoutService.openRegisterSidenav();
  }
}
