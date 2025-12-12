import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { MovieService } from '../../services/movie.service';

@Component({
  selector: 'app-movie-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './movie-detail.component.html',
  styleUrl: './movie-detail.component.scss'
})
export class MovieDetailComponent implements OnInit {
  movie: any = null;
  loading: boolean = false;
  errorMessage: string = '';
  movieId: string = '';

  constructor(
    private movieService: MovieService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.movieId = params['id'];
      console.log('Movie ID from route:', this.movieId);
      this.loadMovie();
    });
  }

  loadMovie(): void {
    this.loading = true;
    this.errorMessage = '';
    
    this.movieService.getMovieById(this.movieId).subscribe({
      next: (response) => {
        this.loading = false;
        
        let movieData = null;

        // === Lógica de Adaptación de Respuesta ===
        
        // 1. Intenta obtener de response.data (el formato que esperabas)
        if (response.data) {
            movieData = response.data;
        } 
        
        // 2. Si no está en .data, intenta obtener de response.msg (como en MovieListComponent)
        else if (response.msg) {
            // Si response.msg es un array (como en la lista), toma el primer elemento.
            if (Array.isArray(response.msg)) {
                movieData = response.msg[0];
            } else {
                movieData = response.msg; // Si es el objeto de la película
            }
        } 
        
        // 3. Caso de fallback (si el API devuelve la película directamente en la raíz)
        else if (response.titulo) { 
            movieData = response;
        }

        // === Asignación Final ===
        
        // Asignamos la película si es un objeto válido.
        if (movieData && Object.keys(movieData).length > 0) {
          this.movie = movieData;
        } else {
          this.errorMessage = 'Película no encontrada o datos incompletos';
        }

      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = 'Error al cargar película';
        console.error('Error loading movie:', error);
      }
    });
  }

  formatDate(date: string): string {
    if (!date) return 'N/A';
    const dateObj = new Date(date);
    return dateObj.toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  editMovie(): void {
    this.router.navigate(['/movies/edit', this.movieId]);
  }

  deleteMovie(): void {
    if (!confirm('¿Está seguro de eliminar esta película?')) {
      return;
    }

    this.movieService.deleteMovie(this.movieId).subscribe({
      next: (response) => {
        if (!response.error) {
          this.router.navigate(['/movies']);
        } else {
          alert('Error al eliminar película');
        }
      },
      error: (error) => {
        console.error('Error deleting movie:', error);
        alert('Error al eliminar película');
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/movies']);
  }
}