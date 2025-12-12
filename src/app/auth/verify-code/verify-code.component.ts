import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-verify-code',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './verify-code.component.html',
  styleUrl: './verify-code.component.scss'
})
export class VerifyCodeComponent implements OnInit {
  code: string = '';
  email: string = '';
  loading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.email = localStorage.getItem('reset_email') || '';
    if (!this.email) {
      this.router.navigate(['/forgot-password']);
    }
  }

  onCodeInput(event: any): void {
    // Solo números
    this.code = event.target.value.replace(/\D/g, '').slice(0, 6);
  }

  onSubmit(): void {
    if (!this.code || this.code.length !== 6) {
      this.errorMessage = 'Por favor ingrese el código de 6 dígitos';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Llamar al servicio de verificación
    this.authService.verifyCode(this.email, this.code).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.error) {
          this.errorMessage = 'Código incorrecto o expirado';
        } else {
          this.successMessage = 'Código verificado correctamente';
          localStorage.setItem('reset_userId', response.data.userId);
          setTimeout(() => {
            this.router.navigate(['/reset-password']);
          }, 1500);
        }
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = 'Código incorrecto o expirado. Intente nuevamente.';
        console.error('Verify code error:', error);
      }
    });
  }

  resendCode(): void {
    this.loading = true;
    this.errorMessage = '';
    
    this.authService.forgotPassword(this.email).subscribe({
      next: (response) => {
        this.loading = false;
        this.successMessage = 'Código reenviado a su correo';
        setTimeout(() => {
          this.successMessage = '';
        }, 3000);
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = 'Error al reenviar código';
      }
    });
  }
}