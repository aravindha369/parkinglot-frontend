import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnInit {
  username = '';
  password = '';
  errorMessage = '';
  hidePassword = true;
  loginForm!: FormGroup;

  constructor(private authService: AuthService, private router: Router, private fb: FormBuilder) {}

  ngOnInit(): void {
    this.buildLoginForm();
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/dashboard']);
    }
  }

  private buildLoginForm () : void {
    this.loginForm = this.fb.group({
      username : ['', [Validators.required, Validators.pattern('^[A-Za-z0-9]+(?:\s[A-Za-z0-9]+)*$')]],
      password : ['', [Validators.required, Validators.pattern('^[A-Za-z0-9@#$%^&+=!]{7,}$')]]
    })
  }

  login(): void {
    this.errorMessage = '';
    this.username = this.loginForm.get('username')?.value;
    this.password=this.loginForm.get('password')?.value;

    if (!this.username || !this.password) {
      this.errorMessage = 'Please enter username and password';
      return;
    }

    const payload = {
      username: this.username,
      password: this.password,
    };

    this.authService.loginService(payload).subscribe({
      next: () => {
        this.username = '';
        this.password = '';
        const role = this.authService.getUserRole();
        if (role === 'ADMIN') {
          this.router.navigate(['/dashboard']);
        } else {
          this.router.navigate(['/dashboard']);
        }
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Login failed. Please try again.';
      },
    });
  }
}
