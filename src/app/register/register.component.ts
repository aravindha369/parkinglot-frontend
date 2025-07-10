import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, SignUpResponse } from '../services/auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-register',
  standalone: false,
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  username = '';
  password = '';
  role = '';
  isLoading = false;
  roles: string[] = [];
  selectedValue: string = '';
  isAdmin:boolean = false;

  constructor(
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {}

  @Input()
  set isRegisterOpen(value: boolean) {
    if (value) {
      this.resetForm();
    }
  }

  ngOnInit() {
    if(this.isAdmin = this.authService.isAdmin()) {
      this.authService.fetchUserRole().subscribe((data) => {
      this.roles = data;
    });
    }
  }

  signUp(): void {
    this.isLoading = true;

    if (!this.username || !this.password || !this.selectedValue) {
      this.snackBar.open('Please enter valid details', 'Close', {
        panelClass: ['snack-error'],
      });
      this.isLoading = false;
      return;
    }

    const payload = {
      username: this.username,
      password: this.password,
      role: this.selectedValue,
    };

    this.authService.signupService(payload).subscribe(
      (signUpResponse: SignUpResponse) => {
        this.isLoading = false;
        this.username = '';
        this.password = '';
        this.selectedValue = '';
        this.snackBar.open(signUpResponse.message, 'Close', {
          duration: 3000,
          panelClass: ['snack-success'],
          horizontalPosition: 'end',
          verticalPosition: 'bottom',
        });
      },
      (err) => {
        this.snackBar.open(err.error?.message, 'Close', {
          duration: 3000,
          panelClass: ['snack-error'],
          horizontalPosition: 'end',
          verticalPosition: 'bottom',
        });
        this.isLoading = false;
      }
    );
  }

  resetForm() {
    this.username = '';
    this.password = '';
    this.selectedValue = '';
  }
}
