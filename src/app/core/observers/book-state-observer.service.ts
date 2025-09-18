import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { Book } from '@app/features/books/models/book.model';

// Observer Pattern: Notifies multiple observers about state changes
export interface BookEvent {
  type: 'BOOK_ADDED' | 'BOOK_UPDATED' | 'BOOK_DELETED' | 'BOOK_BORROWED' | 'BOOK_RETURNED';
  book: Book;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class BookStateObserver {
  // BehaviorSubject holds the current value and emits it to new subscribers
  private booksSubject = new BehaviorSubject<Book[]>([]);
  
  // Subject for book events
  private bookEventsSubject = new Subject<BookEvent>();
  
  // Observable streams for components to subscribe to
  public books$ = this.booksSubject.asObservable();
  public bookEvents$ = this.bookEventsSubject.asObservable();
  
  // Statistics tracking
  private statisticsSubject = new BehaviorSubject({
    totalBooks: 0,
    availableBooks: 0,
    borrowedBooks: 0,
    lastUpdate: new Date()
  });
  public statistics$ = this.statisticsSubject.asObservable();

  constructor() {
    // Subscribe to book events to update statistics
    this.bookEvents$.subscribe(event => {
      this.updateStatistics();
    });
  }

  // Methods to update book state and notify observers
  addBook(book: Book): void {
    const currentBooks = this.booksSubject.value;
    const updatedBooks = [...currentBooks, book];
    this.booksSubject.next(updatedBooks);
    
    this.notifyEvent({
      type: 'BOOK_ADDED',
      book,
      timestamp: new Date()
    });
  }

  updateBook(updatedBook: Book): void {
    const currentBooks = this.booksSubject.value;
    const updatedBooks = currentBooks.map(book => 
      book.id === updatedBook.id ? updatedBook : book
    );
    this.booksSubject.next(updatedBooks);
    
    this.notifyEvent({
      type: 'BOOK_UPDATED',
      book: updatedBook,
      timestamp: new Date()
    });
  }

  deleteBook(bookId: string): void {
    const currentBooks = this.booksSubject.value;
    const bookToDelete = currentBooks.find(book => book.id === bookId);
    
    if (bookToDelete) {
      const updatedBooks = currentBooks.filter(book => book.id !== bookId);
      this.booksSubject.next(updatedBooks);
      
      this.notifyEvent({
        type: 'BOOK_DELETED',
        book: bookToDelete,
        timestamp: new Date()
      });
    }
  }

  borrowBook(bookId: string): void {
    const currentBooks = this.booksSubject.value;
    const updatedBooks = currentBooks.map(book => {
      if (book.id === bookId && book.availableCopies > 0) {
        const updatedBook = {
          ...book,
          availableCopies: book.availableCopies - 1,
          available: book.availableCopies - 1 > 0
        };
        
        this.notifyEvent({
          type: 'BOOK_BORROWED',
          book: updatedBook,
          timestamp: new Date()
        });
        
        return updatedBook;
      }
      return book;
    });
    
    this.booksSubject.next(updatedBooks);
  }

  private notifyEvent(event: BookEvent): void {
    this.bookEventsSubject.next(event);
  }

  private updateStatistics(): void {
    const books = this.booksSubject.value;
    const stats = {
      totalBooks: books.length,
      availableBooks: books.filter(book => book.available).length,
      borrowedBooks: books.filter(book => !book.available).length,
      lastUpdate: new Date()
    };
    
    this.statisticsSubject.next(stats);
  }

  // Method to initialize with books (for demo purposes)
  initializeBooks(books: Book[]): void {
    this.booksSubject.next(books);
    this.updateStatistics();
  }
}