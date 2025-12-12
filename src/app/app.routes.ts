import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { ForgotPasswordComponent } from './auth/forgot-password/forgot-password.component';
import { VerifyCodeComponent } from './auth/verify-code/verify-code.component';
import { ResetPasswordComponent } from './auth/reset-password/reset-password.component';
import { MovieListComponent } from './movies/movie-list/movie-list.component';
import { MovieDetailComponent } from './movies/movie-detail/movie-detail.component';
import { MovieFormComponent } from './movies/movie-form/movie-form.component';
import { EditProfileComponent } from './profile/edit-profile/edit-profile.component';
import { authGuard } from './auth/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'verify-code', component: VerifyCodeComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  
  // Rutas protegidas
  { path: 'movies', component: MovieListComponent, canActivate: [authGuard] },
  { path: 'movies/new', component: MovieFormComponent, canActivate: [authGuard] },
  { path: 'movies/edit/:id', component: MovieFormComponent, canActivate: [authGuard] },
  { path: 'movies/:id', component: MovieDetailComponent, canActivate: [authGuard] },
  { path: 'profile', component: EditProfileComponent, canActivate: [authGuard] },
  
  { path: '**', redirectTo: '/login' }
];