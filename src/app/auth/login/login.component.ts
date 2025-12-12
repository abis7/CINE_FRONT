// src/app/auth/login/login.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss' // Usaremos este SCSS
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  loading: boolean = false;
  errorMessage: string = '';
  showPassword: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    if (!this.email || !this.password) {
      this.errorMessage = 'Por favor complete todos los campos';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.authService.login({ email: this.email, password: this.password })
      .subscribe({
        next: (response) => {
          this.loading = false;
          if (response.error) {
            this.errorMessage = response.message || 'Credenciales incorrectas'; 
          } else {
            this.authService.setToken(response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user)); 
            this.router.navigate(['/movies']);
          }
        },
        error: (error) => {
          this.loading = false;
          this.errorMessage = 'Error al iniciar sesión. Verifique sus credenciales.';
          console.error('Login error:', error);
        }
      });
  }
}