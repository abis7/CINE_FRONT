// src/app/services/movie.service.ts
import { Injectable } from '@angular/core';
import { HttpHeaders, HttpClient } from '@angular/common/http'; // ¡HttpClient importado!
import { Observable } from 'rxjs';


@Injectable({
 providedIn: 'root'
})
export class MovieService {
 private movieUrl = 'http://localhost:8080/movies';


 constructor(private http: HttpClient) { }


 private getHeaders(): HttpHeaders {
   return new HttpHeaders({
     'Content-Type': 'application/json'
   });
 }


 getAllMovies(): Observable<any> {
   // GET http://localhost:8080/movies
   return this.http.get(this.movieUrl);
 }


 getMovieById(id: string): Observable<any> {
   // GET http://localhost:8080/movies/{id}
   return this.http.get(`${this.movieUrl}/${id}`);
 }


 createMovie(movieData: any): Observable<any> {
   // POST http://localhost:8080/movies
   return this.http.post(this.movieUrl, movieData, { headers: this.getHeaders() });
 }


 updateMovie(id: string, movieData: any): Observable<any> {
   // PUT http://localhost:8080/movies/{id}
   return this.http.put(`${this.movieUrl}/${id}`, movieData, { headers: this.getHeaders() });
 }


 deleteMovie(id: string): Observable<any> {
   // DELETE http://localhost:8080/movies/{id}
   return this.http.delete(`${this.movieUrl}/${id}`);
 }
}

