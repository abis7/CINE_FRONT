import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // URL base del endpoint de autenticación de tu API Node.js (Express)
  private authUrl = 'http://localhost:3000/auth'; 
  
  // Hash MD5 de la 'simpleAuth' para las rutas de nivel 0 (públicas)
  // Corresponde a '2846bfbf4c999745b31a22b3577e747e' en el backend
  private simpleAuthHash = '2846bfbf4c999745b31a22b3577e747e';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  // Headers para rutas públicas (nivel 0: sin JWT, solo 'simpleAuth')
  private getSimpleHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'simple': this.simpleAuthHash // Middleware tipo 0
    });
  }

  // Headers para rutas protegidas (nivel 1: con JWT en 'Authorization')
  private getAuthHeaders(): HttpHeaders {
    const token = this.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}` // Middleware tipo 1
    });
  }

  // ============ MÉTODOS PÚBLICOS (nivel 0) ============

  /**
   * Inicia sesión de usuario.
   * @param email Email del usuario.
   * @param password Contraseña del usuario.
   * @returns Observable con la respuesta de la API (incluye token y datos de usuario).
   */
  login(email: string, password: string): Observable<any> {
    return this.http.post(
      `${this.authUrl}/signin`,
      { email, password },
      { headers: this.getSimpleHeaders() }
    );
  }

  /**
   * Registra un nuevo usuario.
   * @param userData Datos del usuario para el registro.
   * @returns Observable con la respuesta de la API.
   */
  register(userData: any): Observable<any> {
    return this.http.post(
      `${this.authUrl}/signup`,
      userData,
      { headers: this.getSimpleHeaders() }
    );
  }

  /**
   * Solicita el envío de un código de recuperación de contraseña (Olvidé mi contraseña).
   * @param email Email para el que se solicita la recuperación.
   * @returns Observable con la respuesta de la API.
   */
  forgotPassword(email: string): Observable<any> {
    return this.http.post(
      `${this.authUrl}/forgot-password`,
      { email },
      { headers: this.getSimpleHeaders() }
    );
  }

  /**
   * Verifica el código de recuperación enviado.
   * @param email Email asociado al código.
   * @param code Código de verificación.
   * @returns Observable con la respuesta de la API (incluye userId si es válido).
   */
  verifyCode(email: string, code: string): Observable<any> {
    return this.http.post(
      `${this.authUrl}/verify-code`,
      { email, code },
      { headers: this.getSimpleHeaders() }
    );
  }

  /**
   * Resetea la contraseña con el ID de usuario obtenido de la verificación del código.
   * @param userId ID del usuario.
   * @param newPassword Nueva contraseña.
   * @returns Observable con la respuesta de la API.
   */
  resetPassword(userId: string, newPassword: string): Observable<any> {
    return this.http.post(
      `${this.authUrl}/reset-password`,
      { userId, newPassword },
      { headers: this.getSimpleHeaders() }
    );
  }

  // ============ MÉTODOS PROTEGIDOS (nivel 1 - JWT) ============

  /**
   * Actualiza el perfil del usuario actual (requiere JWT).
   * @param data Datos a actualizar (nombre, apellidos, telefono).
   * @returns Observable con la respuesta de la API.
   */
  updateProfile(data: any): Observable<any> {
    // Es una petición PUT al endpoint protegido /auth/profile
    return this.http.put(
      `${this.authUrl}/profile`,
      data,
      { headers: this.getAuthHeaders() }
    );
  }

  /**
   * Solicita el envío de un código para cambiar la contraseña desde el perfil (requiere JWT).
   * @returns Observable con la respuesta de la API.
   */
  requestPasswordChange(): Observable<any> {
    return this.http.post(
      `${this.authUrl}/request-password-change`,
      {},
      { headers: this.getAuthHeaders() }
    );
  }

  // ============ GESTIÓN DE SESIÓN ============

  /**
   * Guarda el token JWT en el almacenamiento local.
   * @param token El token JWT recibido.
   */
  setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  /**
   * Obtiene el token JWT del almacenamiento local.
   * @returns El token o null.
   */
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  /**
   * Guarda los datos del usuario en el almacenamiento local.
   * @param user Los datos del usuario.
   */
  setUser(user: any): void {
    localStorage.setItem('user', JSON.stringify(user));
  }

  /**
   * Obtiene los datos del usuario del almacenamiento local.
   * @returns Los datos del usuario como objeto o null.
   */
  getUser(): any {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  /**
   * Verifica si el usuario ha iniciado sesión.
   * @returns True si existe un token, False en caso contrario.
   */
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  /**
   * Cierra la sesión del usuario.
   * Elimina el token y los datos de usuario y navega a la página de login.
   */
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }
}