// Book Facade Service - Implements the Facade Pattern
import { Injectable } from '@angular/core';
import { Observable, of, combineLatest, BehaviorSubject } from 'rxjs';
import { map, switchMap, tap } from 'rxjs/operators';
import { BookService } from '@app/features/books/services/book.service';
import { InventoryService } from '@app/features/books/services/inventory/inventory.service';
import { ReservationService, Reservation, WaitlistEntry } from '@app/features/books/services/reservation/reservation.service';
import { Book } from '@app/features/books/models/book.model';

export interface BookFilters {
  category?: string;
  author?: string;
  available?: boolean;
  year?: number;
}

export interface BookDetails extends Book {
  location: string;
  availableCopies: number;
  totalCopies: number;
  reservations: number;
  waitlistCount: number;
}

export interface AvailabilityStatus {
  available: boolean;
  availableCopies: number;
  nextAvailableDate?: Date;
  waitlistPosition?: number;
}

export interface ReadingHistory {
  bookId: string;
  title: string;
  startDate: Date;
  endDate?: Date;
  rating?: number;
}

/**
 * FACADE PATTERN Implementation
 * This service provides a simplified interface to complex book management operations
 * by combining multiple services (BookService, InventoryService, ReservationService)
 * into a single, easy-to-use API.
 */
@Injectable({
  providedIn: 'root'
})
export class BookFacadeService {
  private bookCache = new Map<string, Book>();
  private readingHistory$ = new BehaviorSubject<ReadingHistory[]>([]);
  private recommendationCache = new Map<string, Book[]>();

  constructor(
    private bookService: BookService,
    private inventoryService: InventoryService,
    private reservationService: ReservationService
  ) {
    console.log('BookFacadeService initialized - Facade Pattern');
  }
  /**
   * Search books with filters - combines multiple data sources
   */
  searchBooks(query: string, filters?: BookFilters): Observable<Book[]> {
    return this.bookService.getBooks().pipe(
      map(books => {
        let filteredBooks = books;
        
        // Apply search query
        if (query) {
          const searchTerm = query.toLowerCase();
          filteredBooks = filteredBooks.filter(book =>
            book.title.toLowerCase().includes(searchTerm) ||
            book.author.toLowerCase().includes(searchTerm) ||
            book.isbn.includes(searchTerm)
          );
        }
        
        // Apply filters
        if (filters) {
          if (filters.category) {
            filteredBooks = filteredBooks.filter(book => 
              book.category === filters.category
            );
          }
          if (filters.author) {
            filteredBooks = filteredBooks.filter(book => 
              book.author.toLowerCase().includes(filters.author.toLowerCase())
            );
          }
          if (filters.available !== undefined) {
            filteredBooks = filteredBooks.filter(book => 
              book.available === filters.available
            );
          }
          if (filters.year) {
            filteredBooks = filteredBooks.filter(book => 
              book.publishYear === filters.year
            );
          }
        }
        
        // Cache results
        filteredBooks.forEach(book => this.bookCache.set(book.id, book));
        
        return filteredBooks;
      })
    );
  }

  /**
   * Get comprehensive book details from multiple services
   */
  getBookDetails(bookId: string): Observable<BookDetails> {
    // Check cache first
    const cachedBook = this.bookCache.get(bookId);
    const book$ = cachedBook ? of(cachedBook) : this.bookService.getBook(bookId);
    
    return combineLatest([
      book$,
      this.inventoryService.getInventoryItem(bookId),
      this.inventoryService.getLocation(bookId),
      this.reservationService.getActiveReservations()
    ]).pipe(
      map(([book, inventory, location, reservations]) => {
        if (!book) {
          throw new Error(`Book ${bookId} not found`);
        }
        
        const bookReservations = reservations.filter(r => r.bookId === bookId);
        
        const bookDetails: BookDetails = {
          ...book,
          location: location,
          availableCopies: inventory?.availableCopies || 0,
          totalCopies: inventory?.totalCopies || 0,
          reservations: bookReservations.length,
          waitlistCount: 0 // Will be updated from waitlist service
        };
        
        // Cache the book data
        this.bookCache.set(bookId, book);
        
        return bookDetails;
      })
    );
  }

  /**
   * Reserve a book - orchestrates multiple services
   */
  reserveBook(bookId: string, memberId: string): Observable<Reservation> {
    return this.checkAvailability(bookId).pipe(
      switchMap(availability => {
        if (availability.available) {
          // Book is available, create reservation
          return this.reservationService.createReservation(bookId, memberId).pipe(
            tap(() => {
              // Update inventory
              this.inventoryService.updateInventory(bookId, -1).subscribe();
            })
          );
        } else {
          throw new Error('Book is not available for reservation');
        }
      })
    );
  }
  /**
   * Check book availability across all systems
   */
  checkAvailability(bookId: string): Observable<AvailabilityStatus> {
    return combineLatest([
      this.inventoryService.checkAvailability(bookId),
      this.inventoryService.getInventoryItem(bookId),
      this.reservationService.getActiveReservations(),
      this.reservationService.getWaitlistPosition(bookId, 'current-user') // TODO: Get actual user
    ]).pipe(
      map(([isAvailable, inventory, reservations, waitlistPosition]) => {
        const bookReservations = reservations.filter(r => r.bookId === bookId);
        
        const status: AvailabilityStatus = {
          available: isAvailable,
          availableCopies: inventory?.availableCopies || 0,
          waitlistPosition: waitlistPosition > 0 ? waitlistPosition : undefined
        };
        
        // Calculate next available date based on reservations
        if (!isAvailable && bookReservations.length > 0) {
          const earliestReturn = bookReservations
            .map(r => r.expiryDate)
            .sort((a, b) => a.getTime() - b.getTime())[0];
          status.nextAvailableDate = earliestReturn;
        }
        
        return status;
      })
    );
  }

  /**
   * Get book recommendations based on member's history
   */
  getRecommendations(memberId: string): Observable<Book[]> {
    // Check cache first
    if (this.recommendationCache.has(memberId)) {
      return of(this.recommendationCache.get(memberId)!);
    }
    
    return combineLatest([
      this.readingHistory$.asObservable(),
      this.bookService.getBooks()
    ]).pipe(
      map(([history, allBooks]) => {
        // Simple recommendation algorithm based on categories
        const readCategories = new Set(
          history.map(h => {
            const book = this.bookCache.get(h.bookId);
            return book?.category;
          }).filter(c => c)
        );
        
        const recommendations = allBooks.filter(book => {
          // Recommend books from same categories that haven't been read
          const notRead = !history.some(h => h.bookId === book.id);
          const sameCategory = readCategories.has(book.category);
          return notRead && sameCategory;
        }).slice(0, 5); // Top 5 recommendations
        
        // Cache recommendations
        this.recommendationCache.set(memberId, recommendations);
        
        return recommendations;
      })
    );
  }

  /**
   * Add member to waitlist for a book
   */
  addToWaitlist(bookId: string, memberId: string): Observable<WaitlistEntry> {
    return this.checkAvailability(bookId).pipe(
      switchMap(availability => {
        if (!availability.available) {
          // Book not available, add to waitlist
          return this.reservationService.addToWaitlist(bookId, memberId);
        } else {
          throw new Error('Book is available, no need to join waitlist');
        }
      })
    );
  }

  /**
   * Add book to reading history
   */
  addToReadingHistory(bookId: string, title: string): void {
    const currentHistory = this.readingHistory$.value;
    const newEntry: ReadingHistory = {
      bookId,
      title,
      startDate: new Date()
    };
    
    this.readingHistory$.next([...currentHistory, newEntry]);
  }

  /**
   * Update reading history with end date and rating
   */
  completeReading(bookId: string, rating?: number): void {
    const currentHistory = this.readingHistory$.value;
    const entry = currentHistory.find(h => h.bookId === bookId && !h.endDate);
    
    if (entry) {
      entry.endDate = new Date();
      entry.rating = rating;
      this.readingHistory$.next([...currentHistory]);
    }
  }

  /**
   * Get member's reading history
   */
  getReadingHistory(): Observable<ReadingHistory[]> {
    return this.readingHistory$.asObservable();
  }

  /**
   * Clear all caches
   */
  clearCaches(): void {
    this.bookCache.clear();
    this.recommendationCache.clear();
    console.log('Book facade caches cleared');
  }
}