import { Component, OnInit, OnDestroy } from '@angular/core';
import { BookFacadeService, BookDetails, AvailabilityStatus } from '@app/core/facades/book-facade.service';
import { LibraryConfigService, Theme } from '@app/core/singletons/library-config.service';
import { NotificationServiceLocator } from '@app/core/service-locator/notification-service-locator';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Book } from '../../models/book.model';

@Component({
  selector: 'app-design-patterns-demo',
  template: `
    <div class="patterns-demo" [attr.data-theme]="currentTheme">
      <h1>Design Patterns Demo - Library Management System</h1>
      
      <!-- FACADE PATTERN DEMO -->
      <section class="pattern-section">
        <h2>📚 Facade Pattern - Book Management</h2>
        <div class="demo-controls">
          <input 
            type="text" 
            [(ngModel)]="searchQuery" 
            placeholder="Search books..."
            (input)="searchBooks()"
          />
          <button (click)="getBookDetails('1')">Get Book Details</button>
          <button (click)="checkAvailability('1')">Check Availability</button>
          <button (click)="reserveBook('1')">Reserve Book</button>
          <button (click)="getRecommendations()">Get Recommendations</button>
        </div>
        
        <div class="results" *ngIf="bookDetails">
          <h3>Book Details (from Facade):</h3>
          <p><strong>Title:</strong> {{ bookDetails.title }}</p>
          <p><strong>Author:</strong> {{ bookDetails.author }}</p>
          <p><strong>Location:</strong> {{ bookDetails.location }}</p>
          <p><strong>Available:</strong> {{ bookDetails.availableCopies }}/{{ bookDetails.totalCopies }}</p>
        </div>
        
        <div class="results" *ngIf="availability">
          <h3>Availability Status:</h3>
          <p>Available: {{ availability.available ? 'Yes' : 'No' }}</p>
          <p>Copies: {{ availability.availableCopies }}</p>
        </div>
      </section>      
      <!-- SINGLETON PATTERN DEMO -->
      <section class="pattern-section">
        <h2>⚙️ Singleton Pattern - Library Configuration</h2>
        <div class="demo-controls">
          <div class="config-item">
            <label>Theme:</label>
            <select [(ngModel)]="currentTheme" (change)="changeTheme()">
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>
          
          <button (click)="checkLibraryStatus()">Check Library Status</button>
          <button (click)="clearAllCaches()">Clear All Caches</button>
        </div>
        
        <div class="results">
          <h3>Library Settings:</h3>
          <p>Fine Rate: ${{ fineRate }}/day</p>
          <p>Max Loan Period: {{ maxLoanPeriod }} days</p>
          <p>Library Open: {{ isLibraryOpen ? 'Yes' : 'No' }}</p>
        </div>
      </section>
      
      <!-- SERVICE LOCATOR PATTERN DEMO -->
      <section class="pattern-section">
        <h2>📬 Service Locator Pattern - Notifications</h2>
        <div class="demo-controls">
          <select [(ngModel)]="notificationType">
            <option value="">Select Type</option>
            <option value="email">Email</option>
            <option value="sms">SMS</option>
            <option value="push">Push</option>
            <option value="in-app">In-App</option>
          </select>
          
          <button (click)="sendNotification()">Send Test Notification</button>
          <button (click)="listProviders()">List Available Providers</button>
        </div>
        
        <div class="results" *ngIf="availableProviders.length > 0">
          <h3>Available Providers:</h3>
          <ul>
            <li *ngFor="let provider of availableProviders">{{ provider }}</li>
          </ul>
        </div>
      </section>
    </div>
  `,  styles: [`
    .patterns-demo {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }
    
    .pattern-section {
      margin-bottom: 40px;
      padding: 20px;
      border: 1px solid #ddd;
      border-radius: 8px;
    }
    
    h2 {
      color: #333;
      border-bottom: 2px solid #007bff;
      padding-bottom: 10px;
    }
    
    .demo-controls {
      margin: 20px 0;
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
    }
    
    input, select {
      padding: 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
    }
    
    button {
      padding: 10px 20px;
      background: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    
    button:hover {
      background: #0056b3;
    }
    
    .results {
      margin-top: 20px;
      padding: 15px;
      background: #f0f8ff;
      border-radius: 4px;
    }
    
    .config-item {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    
    [data-theme="dark"] {
      background: #1a1a1a;
      color: white;
    }
    
    [data-theme="dark"] .pattern-section {
      background: #2a2a2a;
      border-color: #444;
    }
    
    [data-theme="dark"] h2 {
      color: white;
    }
    
    [data-theme="dark"] .results {
      background: #333;
    }
  `]
})export class DesignPatternsDemoComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  // Facade Pattern
  searchQuery = '';
  searchResults: Book[] = [];
  bookDetails: BookDetails | null = null;
  availability: AvailabilityStatus | null = null;
  recommendations: Book[] = [];
  
  // Singleton Pattern
  currentTheme: Theme = 'light';
  fineRate = 0;
  maxLoanPeriod = 0;
  isLibraryOpen = false;
  librarySettings: any = {};
  
  // Service Locator Pattern
  notificationType = '';
  notificationTemplate = '';
  availableProviders: string[] = [];
  lastNotificationResult: boolean | null = null;
  preferences = {
    email: true,
    sms: false,
    push: true,
    inApp: true
  };
  
  constructor(
    private bookFacade: BookFacadeService,
    private libraryConfig: LibraryConfigService,
    private notificationLocator: NotificationServiceLocator
  ) {}
  
  ngOnInit(): void {
    // Initialize singleton values
    this.currentTheme = this.libraryConfig.getCurrentTheme();
    this.fineRate = this.libraryConfig.getFineRate();
    this.maxLoanPeriod = this.libraryConfig.getMaxLoanPeriod();
    this.librarySettings = this.libraryConfig.getLibrarySettings();
    
    // Subscribe to theme changes
    this.libraryConfig.getTheme$()
      .pipe(takeUntil(this.destroy$))
      .subscribe(theme => {
        this.currentTheme = theme;
      });
    
    // List available notification providers
    this.listProviders();
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  // FACADE PATTERN METHODS
  searchBooks(): void {
    if (this.searchQuery.length > 0) {
      this.bookFacade.searchBooks(this.searchQuery)
        .pipe(takeUntil(this.destroy$))
        .subscribe(books => {
          this.searchResults = books;
          console.log('Search results:', books);
        });
    } else {
      this.searchResults = [];
    }
  }
  
  getBookDetails(bookId: string): void {
    this.bookFacade.getBookDetails(bookId)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        details => {
          this.bookDetails = details;
          console.log('Book details from facade:', details);
        },
        error => console.error('Error getting book details:', error)
      );
  }
  
  checkAvailability(bookId: string): void {
    this.bookFacade.checkAvailability(bookId)
      .pipe(takeUntil(this.destroy$))
      .subscribe(status => {
        this.availability = status;
        console.log('Availability status:', status);
      });
  }
  
  reserveBook(bookId: string): void {
    this.bookFacade.reserveBook(bookId, 'current-member')
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        reservation => {
          console.log('Book reserved:', reservation);
          alert('Book reserved successfully!');
          this.checkAvailability(bookId);
        },
        error => {
          console.error('Reservation error:', error);
          alert('Failed to reserve book: ' + error.message);
        }
      );
  }  
  getRecommendations(): void {
    this.bookFacade.getRecommendations('current-member')
      .pipe(takeUntil(this.destroy$))
      .subscribe(books => {
        this.recommendations = books;
        console.log('Recommendations:', books);
        alert(`Found ${books.length} book recommendations!`);
      });
  }
  
  // SINGLETON PATTERN METHODS
  changeTheme(): void {
    this.libraryConfig.setTheme(this.currentTheme);
  }
  
  updateFineRate(): void {
    this.libraryConfig.updateFineRate(this.fineRate);
  }
  
  updateLoanPeriod(): void {
    this.libraryConfig.updateMaxLoanPeriod(this.maxLoanPeriod);
  }
  
  checkLibraryStatus(): void {
    this.isLibraryOpen = this.libraryConfig.isLibraryOpen();
    alert(`Library is ${this.isLibraryOpen ? 'OPEN' : 'CLOSED'}`);
  }
  
  clearAllCaches(): void {
    this.libraryConfig.clearAllCaches();
    this.bookFacade.clearCaches();
    alert('All caches cleared!');
  }
  
  // SERVICE LOCATOR PATTERN METHODS
  sendNotification(): void {
    if (!this.notificationType) {
      alert('Please select a notification type');
      return;
    }
    
    const data = {
      title: 'Effective TypeScript',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
      libraryName: 'Central City Library',
      memberId: 'MEM-001',
      amount: 5.50
    };
    
    this.notificationLocator.sendNotification(
      this.notificationType,
      'user@example.com',
      'book-due',
      data
    ).pipe(takeUntil(this.destroy$))
      .subscribe(success => {
        this.lastNotificationResult = success;
        alert(`Notification ${success ? 'sent successfully' : 'failed'}!`);
      });
  }
  
  sendBulkNotifications(): void {
    const notifications = [
      {
        type: 'email',
        recipients: ['user1@example.com', 'user2@example.com'],
        template: 'book-due',
        data: { title: 'Angular in Action', dueDate: '2024-02-01' }
      },
      {
        type: 'sms',
        recipients: ['555-0100', '555-0101'],
        template: 'fine-reminder',
        data: { amount: 10.50 }
      }
    ];
    
    this.notificationLocator.sendBulkNotifications(notifications)
      .pipe(takeUntil(this.destroy$))
      .subscribe(results => {
        const successCount = results.filter(r => r.success).length;
        alert(`Sent ${successCount}/${results.length} notifications successfully!`);
      });
  }
  
  listProviders(): void {
    this.availableProviders = this.notificationLocator.getAvailableProviders();
    console.log('Available notification providers:', this.availableProviders);
  }
  
  updatePreferences(): void {
    this.notificationLocator.setUserNotificationPreferences('current-user', {
      email: this.preferences.email,
      sms: this.preferences.sms,
      push: this.preferences.push,
      inApp: this.preferences.inApp
    });
    console.log('Notification preferences updated');
  }
}