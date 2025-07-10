// auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { jwtDecode, JwtPayload } from 'jwt-decode';

interface LoginPayload {
  username: string;
  password: string;
}
interface LoginResponse {
  token: string;
}
interface SignUpPayload {
  username: string;
  password: string;
  role: string;
}
export interface SignUpResponse {
  message: string;
}

interface DecodedToken extends JwtPayload {
  roles?: { authority: string }[];
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = 'http://localhost:8080/parking/auth';
  private readonly tokenKey = 'jwtToken';

  constructor(private http: HttpClient) {}

  loginService(payload: LoginPayload): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, payload).pipe(
      tap((res) => {
        if (!res.token) {
          throw new Error('Token not found in response');
        }
        this.setToken(res.token);
      })
    );
  }

  signupService(payload: SignUpPayload): Observable<SignUpResponse> {
    return this.http.post<SignUpResponse>(`${this.apiUrl}/register`, payload);
  }

  private setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
  }

  private getDecodedToken(): DecodedToken | null {
    const token = this.getToken();
    if (!token) {
      return null;
    }

    try {
      return jwtDecode<DecodedToken>(token);
    } catch {
      console.error('Invalid token');
      return null;
    }
  }

  getUserRole(): string | null {
    const authority = this.getDecodedToken()?.roles?.[0]?.authority;
    return authority ? authority.replace(/^ROLE_/, '') : null;
  }

  isAdmin(): boolean {
    return this.getUserRole()?.toUpperCase() === 'ADMIN';
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  fetchUserRole(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/roleList`);
  }
}
