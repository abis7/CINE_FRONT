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
  styleUrl: './login.component.scss'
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

    // CORRECCIÓN: Llamar con dos parámetros separados
    this.authService.login(this.email, this.password).subscribe({
      next: (response) => {
        this.loading = false;
        console.log('=== LOGIN RESPONSE ===');
        console.log('Full response:', response);
        
        if (response.error) {
          this.errorMessage = response.msg || 'Error al iniciar sesión';
        } else {
          // Extraer token y datos de usuario
          const token = response.token || response.accessToken || response.jwt;
          const userData = response.data;
          
          console.log('Token extracted:', token);
          console.log('User data extracted:', userData);
          
          if (token && userData) {
            this.authService.setToken(token);
            this.authService.setUser(userData);
            console.log('Token and user saved to localStorage');
            this.router.navigate(['/movies']);
          } else {
            console.error('No token or user data found in response!');
            this.errorMessage = 'Error: Respuesta inválida del servidor';
          }
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Login error:', error);
        this.errorMessage = 'Error al conectar con el servidor';
      }
    });
  }
}