import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private authUrl = 'http://localhost:3000/auth';
  private simpleAuthHash = '2846bfbf4c999745b31a22b3577e747e';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  // Headers para rutas públicas (nivel 0)
  private getSimpleHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Bearer': this.simpleAuthHash
    });
  }

  // Headers para rutas protegidas (nivel 1 - con JWT)
  private getAuthHeaders(): HttpHeaders {
    const token = this.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
'Authorization': `simple ${token}`
    });
  }

  // ============ MÉTODOS PÚBLICOS (nivel 0) ============

  login(email: string, password: string): Observable<any> {
    return this.http.post(
      `${this.authUrl}/signin`,
      { email, password },
      { headers: this.getSimpleHeaders() }
    );
  }

  register(userData: any): Observable<any> {
    return this.http.post(
      `${this.authUrl}/signup`,
      userData,
      { headers: this.getSimpleHeaders() }
    );
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post(
      `${this.authUrl}/forgot-password`,
      { email },
      { headers: this.getSimpleHeaders() }
    );
  }

  verifyCode(email: string, code: string): Observable<any> {
    return this.http.post(
      `${this.authUrl}/verify-code`,
      { email, code },
      { headers: this.getSimpleHeaders() }
    );
  }

  resetPassword(userId: string, newPassword: string): Observable<any> {
    return this.http.post(
      `${this.authUrl}/reset-password`,
      { userId, newPassword },
      { headers: this.getSimpleHeaders() }
    );
  }

  // ============ MÉTODOS PROTEGIDOS (nivel 1 - JWT) ============

  updateProfile(data: any): Observable<any> {
    return this.http.put(
      `${this.authUrl}/profile`,
      data,
      { headers: this.getAuthHeaders() }
    );
  }

  requestPasswordChange(): Observable<any> {
    return this.http.post(
      `${this.authUrl}/request-password-change`,
      {},
      { headers: this.getAuthHeaders() }
    );
  }

  // ============ GESTIÓN DE SESIÓN ============

  setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  setUser(user: any): void {
    localStorage.setItem('user', JSON.stringify(user));
  }

  getUser(): any {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }
}