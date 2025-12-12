import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule, NavigationEnd } from '@angular/router'; 
import { MovieService } from '../../services/movie.service';
import { AuthService } from '../../services/auth.service';
import { filter } from 'rxjs/operators'; // Necesario para el pipe

@Component({
  selector: 'app-movie-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './movie-list.component.html',
  styleUrl: './movie-list.component.scss'
})
export class MovieListComponent implements OnInit {
  movies: any[] = [];
  filteredMovies: any[] = [];
  loading: boolean = false;
  errorMessage: string = '';
  searchTerm: string = '';
  selectedGenre: string = '';
  currentUser: any = null;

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
    private router: Router
  ) {
    // ** SOLUCIÓN DEL ERROR TS2769: Usando un predicado de tipo en el filtro **
    // Esto garantiza a TypeScript que solo los eventos NavigationEnd pasan, resolviendo el error de sobrecarga.
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe(event => {
      // Recarga la lista si la navegación termina y estamos en la ruta de la lista.
      if (event.urlAfterRedirects === '/movies' || event.urlAfterRedirects === '/') {
        this.loadMovies();
      }
    });
  }

  ngOnInit(): void {
    this.currentUser = this.authService.getUser();
    this.loadMovies(); // Carga inicial
  }

  loadMovies(): void {
  this.loading = true;
  this.errorMessage = '';

  this.movieService.getAllMovies().subscribe({
    next: (response) => {
      this.loading = false;

      if (response && Array.isArray(response.msg)) {
        this.movies = response.msg;
      } else {
        this.movies = [];
      }

      this.filterMovies();
    },
    error: (error) => {
      this.loading = false;
      this.errorMessage = 'Error al cargar películas.';
      console.error('Error loading movies:', error);
    }
  });
}


  filterMovies(): void {
    this.filteredMovies = this.movies.filter(movie => {
      // Filtro por título o director
      const matchesSearch = movie.titulo.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                           movie.director.toLowerCase().includes(this.searchTerm.toLowerCase());
                           
      // Filtro por género
      const matchesGenre = !this.selectedGenre || movie.genero === this.selectedGenre;
      
      return matchesSearch && matchesGenre;
    });
  }

  onSearch(): void {
    this.filterMovies();
  }

  onGenreChange(): void {
    this.filterMovies();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedGenre = '';
    this.filterMovies();
  }

  deleteMovie(id: string): void {
    if (!confirm('¿Está seguro de eliminar esta película?')) {
      return;
    }

    this.movieService.deleteMovie(id).subscribe({
      next: (response) => {
        if (!response.error) {
          // Eliminamos del array local para una actualización rápida de la UI
          this.movies = this.movies.filter(m => m.id !== id);
          this.filterMovies();
        }
      },
      error: (error) => {
        console.error('Error deleting movie:', error);
        alert('Error al eliminar película');
      }
    });
  }

  viewMovie(id: string): void {
    this.router.navigate(['/movies', id]);
  }

  editMovie(id: string): void {
    this.router.navigate(['/movies/edit', id]);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}