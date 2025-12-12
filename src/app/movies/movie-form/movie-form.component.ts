import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { MovieService } from '../../services/movie.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-movie-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './movie-form.component.html',
  styleUrl: './movie-form.component.scss'
})
export class MovieFormComponent implements OnInit {
  isEditMode: boolean = false;
  movieId: string = '';
  loading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  maxYear: number = new Date().getFullYear() + 5;

  movieData = {
    titulo: '',
    director: '',
    anio: new Date().getFullYear(),
    duracion_minutos: 0,
    genero: '',
    calificacion: 0,
    sinopsis: '',
    pais_origen: '',
    fecha_estreno: ''
  };

  genres: string[] = [
    'Acción',
    'Aventura',
    'Ciencia Ficción',
    'Comedia',
    'Drama',
    'Terror',
    'Suspenso',
    'Romance',
    'Animación',
    'Documental'
  ];

  constructor(
    private movieService: MovieService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.movieId = params['id'];
        this.loadMovie();
      }
    });
  }

  loadMovie(): void {
    this.loading = true;
    this.errorMessage = '';
    
    this.movieService.getMovieById(this.movieId).subscribe({
      next: (response) => {
        this.loading = false;
        console.log('Load movie response:', response);
        
        let movieData = null;
        
        // Tu backend está devolviendo los datos en 'msg' en lugar de 'data'
        if (response && !response.error) {
          if (response.data) {
            // Caso normal: data existe
            movieData = Array.isArray(response.data) ? response.data[0] : response.data;
          } else if (response.msg && typeof response.msg === 'object') {
            // Caso actual: datos en msg
            movieData = response.msg;
          }
        }
        
        if (movieData && movieData.titulo) {
          // Cargar los datos en el formulario
          this.movieData = {
            titulo: movieData.titulo || '',
            director: movieData.director || '',
            anio: parseInt(movieData.anio) || new Date().getFullYear(),
            duracion_minutos: parseInt(movieData.duracion_minutos) || 0,
            genero: movieData.genero || '',
            calificacion: parseFloat(movieData.calificacion) || 0,
            sinopsis: movieData.sinopsis ? movieData.sinopsis.trim() : '',
            pais_origen: movieData.pais_origen || '',
            fecha_estreno: this.formatDateForInput(movieData.fecha_estreno)
          };
          
          console.log('Movie data loaded:', this.movieData);
        } else {
          this.errorMessage = 'No se pudo cargar la información de la película';
        }
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = 'Error al cargar película';
        console.error('Error loading movie:', error);
      }
    });
  }

  formatDateForInput(date: string): string {
    if (!date) return '';
    try {
      // Si viene "2026-01-08" ya está en el formato correcto
      if (date.match(/^\d{4}-\d{2}-\d{2}$/)) {
        return date;
      }
      // Si viene con hora "2026-01-08T00:00:00"
      const d = new Date(date);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch (e) {
      return '';
    }
  }

  onSubmit(): void {
    // Validaciones
    if (!this.movieData.titulo || !this.movieData.director || !this.movieData.genero) {
      this.errorMessage = 'Por favor complete los campos obligatorios (Título, Director, Género)';
      return;
    }

    if (this.movieData.anio < 1800 || this.movieData.anio > this.maxYear) {
      this.errorMessage = `El año debe estar entre 1800 y ${this.maxYear}`;
      return;
    }

    if (this.movieData.duracion_minutos < 0) {
      this.errorMessage = 'La duración no puede ser negativa';
      return;
    }

    if (this.movieData.calificacion < 0 || this.movieData.calificacion > 10) {
      this.errorMessage = 'La calificación debe estar entre 0 y 10';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const user = this.authService.getUser();
    
    // Preparar payload
    const payload: any = {
      titulo: this.movieData.titulo.trim(),
      director: this.movieData.director.trim(),
      anio: this.movieData.anio,
      duracion_minutos: this.movieData.duracion_minutos,
      genero: this.movieData.genero,
      calificacion: this.movieData.calificacion || null,
      sinopsis: this.movieData.sinopsis ? this.movieData.sinopsis.trim() : null,
      pais_origen: this.movieData.pais_origen ? this.movieData.pais_origen.trim() : null,
      fecha_estreno: this.movieData.fecha_estreno || null
    };

    // Solo incluir usuario_registro en creación
    if (!this.isEditMode) {
      payload.usuario_registro = user?.id || '';
    }

    const request = this.isEditMode
      ? this.movieService.updateMovie(this.movieId, payload)
      : this.movieService.createMovie(payload);

    request.subscribe({
      next: (response) => {
        this.loading = false;
        console.log('Save response:', response);
        
        if (response.error) {
          this.errorMessage = response.msg || 'Error al guardar película';
        } else {
          this.successMessage = this.isEditMode 
            ? 'Película actualizada correctamente' 
            : 'Película creada correctamente';
          setTimeout(() => {
            this.router.navigate(['/movies']);
          }, 1500);
        }
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = 'Error al guardar película. Intente nuevamente.';
        console.error('Error saving movie:', error);
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/movies']);
  }
}