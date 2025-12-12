import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.scss'
})
export class ResetPasswordComponent implements OnInit {
  newPassword: string = '';
  confirmPassword: string = '';
  userId: string = '';
  loading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.userId = localStorage.getItem('reset_userId') || '';
    if (!this.userId) {
      this.router.navigate(['/forgot-password']);
    }
  }

  togglePasswordVisibility(field: string): void {
    if (field === 'password') {
      this.showPassword = !this.showPassword;
    } else {
      this.showConfirmPassword = !this.showConfirmPassword;
    }
  }

  onSubmit(): void {
    // Validaciones
    if (!this.newPassword || !this.confirmPassword) {
      this.errorMessage = 'Por favor complete todos los campos';
      return;
    }

    if (this.newPassword.length < 6) {
      this.errorMessage = 'La contraseña debe tener al menos 6 caracteres';
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.errorMessage = 'Las contraseñas no coinciden';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Llamar al servicio de reset password
    this.authService.resetPassword(this.userId, this.newPassword).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.error) {
          this.errorMessage = 'Error al actualizar contraseña';
        } else {
          this.successMessage = 'Contraseña actualizada correctamente';
          // Limpiar localStorage
          localStorage.removeItem('reset_email');
          localStorage.removeItem('reset_userId');
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
        }
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = 'Error al actualizar contraseña. Intente nuevamente.';
        console.error('Reset password error:', error);
      }
    });
  }
}