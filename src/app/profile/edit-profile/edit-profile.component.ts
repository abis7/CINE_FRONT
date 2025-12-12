import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-edit-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './edit-profile.component.html',
  styleUrl: './edit-profile.component.scss'
})
export class EditProfileComponent implements OnInit {
  loading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  
  profileData = {
    nombre: '',
    apellidos: '',
    telefono: '',
    email: ''
  };

  passwordData = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  showCurrentPassword: boolean = false;
  showNewPassword: boolean = false;
  showConfirmPassword: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Verificar token
    console.log('=== DEBUG TOKEN ===');
    console.log('Token:', this.authService.getToken());
    console.log('User:', this.authService.getUser());
    console.log('Is logged in:', this.authService.isLoggedIn());
    
    this.loadUserData();
  }

  loadUserData(): void {
    const user = this.authService.getUser();
    if (user) {
      this.profileData = {
        nombre: user.nombre || '',
        apellidos: user.apellidos || '',
        telefono: user.telefono || '',
        email: user.email || ''
      };
    } else {
      console.error('No user data found, redirecting to login');
      this.router.navigate(['/login']);
    }
  }

  togglePasswordVisibility(field: string): void {
    if (field === 'current') {
      this.showCurrentPassword = !this.showCurrentPassword;
    } else if (field === 'new') {
      this.showNewPassword = !this.showNewPassword;
    } else {
      this.showConfirmPassword = !this.showConfirmPassword;
    }
  }

  onUpdateProfile(): void {
    if (!this.profileData.nombre || !this.profileData.apellidos) {
      this.errorMessage = 'Nombre y apellidos son obligatorios';
      return;
    }

    // DEBUG: Verificar token antes de la petición
    const token = this.authService.getToken();
    console.log('=== ANTES DE UPDATE ===');
    console.log('Token exists:', !!token);
    console.log('Token value:', token);

    if (!token) {
      this.errorMessage = 'No hay sesión activa. Por favor inicia sesión nuevamente.';
      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 2000);
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.authService.updateProfile(this.profileData).subscribe({
      next: (response) => {
        this.loading = false;
        console.log('Update response:', response);
        
        if (response.error) {
          this.errorMessage = response.msg || 'Error al actualizar perfil';
        } else {
          this.successMessage = 'Perfil actualizado correctamente';
          // Actualizar localStorage
          const user = this.authService.getUser();
          if (user) {
            user.nombre = this.profileData.nombre;
            user.apellidos = this.profileData.apellidos;
            user.telefono = this.profileData.telefono;
            this.authService.setUser(user);
          }
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('=== UPDATE ERROR ===');
        console.error('Full error:', error);
        console.error('Error status:', error.status);
        console.error('Error message:', error.error?.message);
        
        if (error.status === 401) {
          this.errorMessage = 'Sesión expirada. Por favor inicia sesión nuevamente.';
          setTimeout(() => {
            this.authService.logout();
          }, 2000);
        } else {
          this.errorMessage = 'Error al actualizar perfil';
        }
      }
    });
  }

  onChangePassword(): void {
    if (!this.passwordData.currentPassword || !this.passwordData.newPassword || !this.passwordData.confirmPassword) {
      this.errorMessage = 'Complete todos los campos de contraseña';
      return;
    }

    if (this.passwordData.newPassword.length < 6) {
      this.errorMessage = 'La nueva contraseña debe tener al menos 6 caracteres';
      return;
    }

    if (this.passwordData.newPassword !== this.passwordData.confirmPassword) {
      this.errorMessage = 'Las contraseñas no coinciden';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.authService.requestPasswordChange().subscribe({
      next: (response) => {
        this.loading = false;
        if (response.error) {
          this.errorMessage = response.msg || 'Error al cambiar contraseña';
        } else {
          this.successMessage = 'Solicitud de cambio de contraseña enviada. Revise su correo.';
          this.passwordData = {
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
          };
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Change password error:', error);
        
        if (error.status === 401) {
          this.errorMessage = 'Sesión expirada. Por favor inicia sesión nuevamente.';
          setTimeout(() => {
            this.authService.logout();
          }, 2000);
        } else {
          this.errorMessage = 'Error al solicitar cambio de contraseña';
        }
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/movies']);
  }
}