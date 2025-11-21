import { Component, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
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
  isAdmin: boolean = false;
  signupForm!: FormGroup;

  constructor(
    private authService: AuthService,
    private snackBar: MatSnackBar,
    private fb: FormBuilder
  ) {}

  @Input()
  set isRegisterOpen(value: boolean) {
    if (value) {
      this.resetForm();
    }
  }

  ngOnInit() {
    if ((this.isAdmin = this.authService.isAdmin())) {
      this.authService.fetchUserRole().subscribe((data) => {
        this.roles = data;
        this.buildSignup();
      });
    }
  }

  private buildSignup(): void {
    this.signupForm = this.fb.group({
      username: ['',[Validators.required,Validators.pattern('^[A-Za-z0-9]+(?:\\s[A-Za-z0-9]+)*$')]],
      password: ['',[Validators.required, Validators.pattern('^[A-Za-z0-9@#$%^&+=!]{7,}$')]],
      role: ['', Validators.required]
    });
  }

  signUp(): void {
    this.isLoading = true;
    this.username = this.signupForm.get('username')?.value;
    this.password = this.signupForm.get('password')?.value;
    this.selectedValue = this.signupForm.get('role')?.value;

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

        this.signupForm.reset();
        Object.keys(this.signupForm.controls).forEach((key) => {
          const control = this.signupForm.get(key);
          control?.setErrors(null);
          control?.markAsPristine();
          control?.markAsUntouched();
        });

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
    this.signupForm.reset();
        Object.keys(this.signupForm.controls).forEach((key) => {
          const control = this.signupForm.get(key);
          control?.setErrors(null);
          control?.markAsPristine();
          control?.markAsUntouched();
        });
  }
}
