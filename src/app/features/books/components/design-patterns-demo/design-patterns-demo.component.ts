import { Component, OnInit, OnDestroy } from '@angular/core';
import { Observable, Subject, takeUntil } from 'rxjs';
import { Book } from '../../models/book.model';

// Pattern imports
import { BookFacadeService } from '@app/core/facades/book-facade.service';
import { LibraryConfigService } from '@app/core/singletons/library-config.service';
import { BookSortingService } from '@app/core/strategies/book-sorting.service';
import { NotificationFactory } from '@app/core/factories/notification-factory.service';
import { BookStateObserver, BookEvent } from '@app/core/observers/book-state-observer.service';
import { BookService } from '../../services/book.service';

@Component({
  selector: 'app-design-patterns-demo',
  templateUrl: './design-patterns-demo.component.html',
  styleUrls: ['./design-patterns-demo.component.scss']
})
export class DesignPatternsDemoComponent implements OnInit, OnDestroy {
  // Observables
  books$: Observable<Book[]>;
  bookEvents$: Observable<BookEvent>;
  statistics$: Observable<any>;
  
  // Component state
  books: Book[] = [];
  currentEvents: BookEvent[] = [];
  selectedPattern = 'facade';
  searchTerm = '';
  selectedCategory = '';
  currentSortStrategy = 'title';
  
  // Available patterns for demo
  availablePatterns = [
    { key: 'facade', name: 'Facade Pattern', description: 'Simplified interface to complex subsystems' },
    { key: 'singleton', name: 'Singleton Pattern', description: 'Ensures only one instance exists' },
    { key: 'strategy', name: 'Strategy Pattern', description: 'Family of interchangeable algorithms' },
    { key: 'factory', name: 'Factory Pattern', description: 'Creates objects without specifying exact classes' },
    { key: 'observer', name: 'Observer Pattern', description: 'Notifies multiple observers about changes' }
  ];

  // Configuration from singleton
  libraryConfig: any = {};
  
  // Available sorting strategies
  sortingStrategies: Array<{ key: string, name: string }> = [];
  
  private destroy$ = new Subject<void>();

  constructor(
    private bookFacade: BookFacadeService, // Facade Pattern
    private libraryConfigService: LibraryConfigService, // Singleton Pattern  
    private sortingService: BookSortingService, // Strategy Pattern
    private notificationFactory: NotificationFactory, // Factory Pattern
    private bookStateObserver: BookStateObserver, // Observer Pattern
    private bookService: BookService // Original service for comparison
  ) {
    // Initialize observables
    this.books$ = this.bookFacade.getBooksWithFilters();
    this.bookEvents$ = this.bookStateObserver.bookEvents$;
    this.statistics$ = this.bookStateObserver.statistics$;
  }
  ngOnInit(): void {
    this.initializeDemo();
    this.loadLibraryConfiguration();
    this.loadSortingStrategies();
    this.subscribeToBookEvents();
    this.subscribeToBooks();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeDemo(): void {
    // Load initial books and initialize observer
    this.bookService.getBooks().pipe(
      takeUntil(this.destroy$)
    ).subscribe(books => {
      this.books = books;
      this.bookStateObserver.initializeBooks(books);
    });
  }

  private loadLibraryConfiguration(): void {
    // Singleton Pattern: Get configuration from singleton service
    this.libraryConfig = this.libraryConfigService.getAllConfigs();
  }

  private loadSortingStrategies(): void {
    // Strategy Pattern: Get available sorting strategies
    this.sortingStrategies = this.sortingService.getAvailableStrategies();
  }

  private subscribeToBookEvents(): void {
    // Observer Pattern: Subscribe to book events
    this.bookEvents$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(event => {
      this.currentEvents.unshift(event);
      // Keep only last 10 events
      if (this.currentEvents.length > 10) {
        this.currentEvents = this.currentEvents.slice(0, 10);
      }
    });
  }

  private subscribeToBooks(): void {
    // Facade Pattern: Subscribe to filtered books
    this.books$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(books => {
      this.books = books;
    });
  }
  // ========== FACADE PATTERN DEMO ==========
  onSearchTermChange(term: string): void {
    this.searchTerm = term;
    this.bookFacade.setSearchTerm(term);
    
    // Factory Pattern: Create notification
    const notification = this.notificationFactory.createInfoNotification(
      `Search applied: "${term}"`
    );
    notification.show();
  }

  onCategoryFilterChange(category: string): void {
    this.selectedCategory = category;
    this.bookFacade.setCategoryFilter(category);
    
    // Factory Pattern: Create notification  
    const notification = this.notificationFactory.createInfoNotification(
      `Category filter applied: "${category || 'All'}"`
    );
    notification.show();
  }

  performComplexOperation(bookId: string): void {
    // Facade Pattern: Perform complex operation through simplified interface
    this.bookFacade.performComplexBookOperation(bookId).subscribe(
      result => {
        console.log('Complex operation result:', result);
        const notification = this.notificationFactory.createSuccessNotification(
          'Complex book operation completed successfully'
        );
        notification.show();
      }
    );
  }

  // ========== SINGLETON PATTERN DEMO ==========
  updateLibraryConfig(key: string, value: any): void {
    this.libraryConfigService.setConfig(key, value);
    this.libraryConfig = this.libraryConfigService.getAllConfigs();
    
    const notification = this.notificationFactory.createSuccessNotification(
      `Configuration updated: ${key} = ${value}`
    );
    notification.show();
  }

  resetToDefaults(): void {
    // Demonstrate singleton persistence
    this.libraryConfigService.setConfig('maxBooksPerUser', 5);
    this.libraryConfigService.setConfig('loanDurationDays', 14);
    this.loadLibraryConfiguration();
    
    const notification = this.notificationFactory.createInfoNotification(
      'Configuration reset to defaults'
    );
    notification.show();
  }
  // ========== STRATEGY PATTERN DEMO ==========
  changeSortingStrategy(strategyKey: string): void {
    this.currentSortStrategy = strategyKey;
    this.sortingService.setStrategy(strategyKey);
    
    // Apply the new sorting strategy
    this.books = this.sortingService.sortBooks(this.books);
    
    const strategy = this.sortingService.getCurrentStrategy();
    const notification = this.notificationFactory.createInfoNotification(
      `Sorting changed to: ${strategy.getName()}`
    );
    notification.show();
  }

  applySorting(): void {
    this.books = this.sortingService.sortBooks(this.books);
    
    const notification = this.notificationFactory.createSuccessNotification(
      'Books sorted successfully'
    );
    notification.show();
  }

  // ========== FACTORY PATTERN DEMO ==========
  createNotification(type: string): void {
    const messages = {
      success: 'This is a success notification created by factory!',
      error: 'This is an error notification created by factory!',
      warning: 'This is a warning notification created by factory!',
      info: 'This is an info notification created by factory!'
    };
    
    const notification = this.notificationFactory.createNotification(
      type, 
      messages[type as keyof typeof messages] || 'Default message'
    );
    notification.show();
  }

  // ========== OBSERVER PATTERN DEMO ==========
  simulateBookBorrow(bookId: string): void {
    // Observer Pattern: Trigger state change that notifies all observers
    this.bookStateObserver.borrowBook(bookId);
    
    const notification = this.notificationFactory.createSuccessNotification(
      'Book borrowed - observers notified!'
    );
    notification.show();
  }

  simulateBookReturn(bookId: string): void {
    // Find the book and "return" it (increase available copies)
    const book = this.books.find(b => b.id === bookId);
    if (book) {
      const updatedBook = {
        ...book,
        availableCopies: book.availableCopies + 1,
        available: true
      };
      
      this.bookStateObserver.updateBook(updatedBook);
      
      const notification = this.notificationFactory.createSuccessNotification(
        'Book returned - observers notified!'
      );
      notification.show();
    }
  }
  // ========== UTILITY METHODS ==========
  selectPattern(patternKey: string): void {
    this.selectedPattern = patternKey;
    
    const pattern = this.availablePatterns.find(p => p.key === patternKey);
    const notification = this.notificationFactory.createInfoNotification(
      `Switched to ${pattern?.name} demo`
    );
    notification.show();
  }

  getUniqueCategories(): string[] {
    const categories = new Set(this.books.map(book => book.category));
    return Array.from(categories);
  }

  clearEvents(): void {
    this.currentEvents = [];
    const notification = this.notificationFactory.createInfoNotification(
      'Event log cleared'
    );
    notification.show();
  }

  // ========== DEMO RESET METHODS ==========
  resetDemo(): void {
    // Reset all demo states
    this.searchTerm = '';
    this.selectedCategory = '';
    this.bookFacade.setSearchTerm('');
    this.bookFacade.setCategoryFilter('');
    this.sortingService.setStrategy('title');
    this.currentSortStrategy = 'title';
    this.selectedPattern = 'facade';
    this.clearEvents();
    
    // Reinitialize books
    this.initializeDemo();
    
    const notification = this.notificationFactory.createSuccessNotification(
      'Demo reset completed'
    );
    notification.show();
  }

  // ========== GETTERS FOR TEMPLATE ==========
  get currentPatternInfo() {
    return this.availablePatterns.find(p => p.key === this.selectedPattern);
  }

  get isPatternSelected() {
    return (patternKey: string) => this.selectedPattern === patternKey;
  }

  trackByBookId(index: number, book: Book): string {
    return book.id;
  }
}
