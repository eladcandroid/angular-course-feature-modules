import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Book } from '../models/book.model';

@Injectable()
export class BookService {
  private apiUrl = '/api/books';

  constructor(private http: HttpClient) {}

  getBooks(): Observable<Book[]> {
    // Simulated data
    return of([
      {
        id: '1',
        isbn: '978-0134685991',
        title: 'Effective TypeScript',
        author: 'Dan Vanderkam',
        publisher: "O'Reilly",
        publishYear: 2019,
        category: 'Programming',
        available: true,
        totalCopies: 3,
        availableCopies: 2
      },
      {
        id: '2',
        isbn: '978-1617295959',
        title: 'Angular in Action',
        author: 'Jeremy Wilken',        publisher: 'Manning',
        publishYear: 2018,
        category: 'Programming',
        available: true,
        totalCopies: 2,
        availableCopies: 1
      }
    ]);
  }

  getBook(id: string): Observable<Book | undefined> {
    return this.http.get<Book>(`${this.apiUrl}/${id}`);
  }

  addBook(book: Book): Observable<Book> {
    return this.http.post<Book>(this.apiUrl, book);
  }

  updateBook(id: string, book: Partial<Book>): Observable<Book> {
    return this.http.patch<Book>(`${this.apiUrl}/${id}`, book);
  }

  deleteBook(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}