import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss'
})
export class ForgotPasswordComponent {
  email: string = '';
  loading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit(): void {
    if (!this.email) {
      this.errorMessage = 'Por favor ingrese su correo electrónico';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.authService.forgotPassword(this.email).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.error) {
          this.errorMessage = response.msg || 'Error al enviar código';
        } else {
          this.successMessage = 'Código enviado a su correo electrónico';
          localStorage.setItem('reset_email', this.email);
          setTimeout(() => {
            this.router.navigate(['/verify-code']);
          }, 2000);
        }
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = 'Error al enviar código. Verifique su correo.';
        console.error('Forgot password error:', error);
      }
    });
  }
}