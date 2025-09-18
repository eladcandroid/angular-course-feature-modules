import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, map, combineLatest } from 'rxjs';
import { BookService } from '@app/features/books/services/book.service';
import { Book } from '@app/features/books/models/book.model';

// Facade Pattern: Provides a simplified interface to complex subsystems
@Injectable({
  providedIn: 'root'
})
export class BookFacadeService {
  private searchTermSubject = new BehaviorSubject<string>('');
  private categoryFilterSubject = new BehaviorSubject<string>('');
  
  constructor(private bookService: BookService) {}

  // Simplified interface that combines multiple operations
  getBooksWithFilters(): Observable<Book[]> {
    return combineLatest([
      this.bookService.getBooks(),
      this.searchTermSubject.asObservable(),
      this.categoryFilterSubject.asObservable()
    ]).pipe(
      map(([books, searchTerm, category]) => {
        return books.filter(book => {
          const matchesSearch = !searchTerm || 
            book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            book.author.toLowerCase().includes(searchTerm.toLowerCase());
          
          const matchesCategory = !category || book.category === category;
          
          return matchesSearch && matchesCategory;
        });
      })
    );
  }

  setSearchTerm(term: string): void {
    this.searchTermSubject.next(term);
  }

  setCategoryFilter(category: string): void {
    this.categoryFilterSubject.next(category);
  }

  // Facade method that handles complex book operations
  performComplexBookOperation(bookId: string): Observable<any> {
    // This method hides the complexity of multiple service calls
    return this.bookService.getBook(bookId).pipe(
      map(book => ({
        bookDetails: book,
        relatedBooks: [], // Would normally fetch related books
        recommendations: [], // Would normally fetch recommendations
        availability: book?.available ? 'Available' : 'Not Available'
      }))
    );
  }
}