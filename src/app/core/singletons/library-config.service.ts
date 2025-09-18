// Library Configuration Service - Implements the Singleton Pattern
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface OpeningHours {
  monday: { open: string; close: string };
  tuesday: { open: string; close: string };
  wednesday: { open: string; close: string };
  thursday: { open: string; close: string };
  friday: { open: string; close: string };
  saturday: { open: string; close: string };
  sunday: { open: string; close: string };
}

export interface LibrarySettings {
  libraryName: string;
  address: string;
  phone: string;
  email: string;
  openingHours: OpeningHours;
  maxLoanPeriodDays: number;
  maxRenewals: number;
  fineRatePerDay: number;
  maxBooksPerMember: number;
  reservationValidityDays: number;
}

export type Theme = 'light' | 'dark' | 'auto';
export type Language = 'en' | 'es' | 'fr' | 'he';

export interface UserPreferences {
  theme: Theme;
  language: Language;
  emailNotifications: boolean;
  smsNotifications: boolean;
  pushNotifications: boolean;
  autoRenewLoans: boolean;
}

/**
 * SINGLETON PATTERN Implementation
 * This service ensures only one instance exists throughout the application
 * managing global configuration and state.
 */
@Injectable({
  providedIn: 'root' // This ensures singleton at root level
})
export class LibraryConfigService {
  private static instance: LibraryConfigService;
  private settings: LibrarySettings;
  private userPreferences: UserPreferences;
  private theme$ = new BehaviorSubject<Theme>('light');
  private language$ = new BehaviorSubject<Language>('en');
  private cacheTimestamps = new Map<string, number>();

  constructor() {
    // Ensure single instance
    if (LibraryConfigService.instance) {
      return LibraryConfigService.instance;
    }
    
    LibraryConfigService.instance = this;
    console.log('LibraryConfigService singleton instance created');
    
    this.initializeSettings();
    this.loadUserPreferences();
  }
  private initializeSettings(): void {
    this.settings = {
      libraryName: 'Central City Library',
      address: '123 Main St, City, State 12345',
      phone: '555-0123',
      email: 'info@library.org',
      openingHours: {
        monday: { open: '09:00', close: '20:00' },
        tuesday: { open: '09:00', close: '20:00' },
        wednesday: { open: '09:00', close: '20:00' },
        thursday: { open: '09:00', close: '20:00' },
        friday: { open: '09:00', close: '18:00' },
        saturday: { open: '10:00', close: '17:00' },
        sunday: { open: '12:00', close: '17:00' }
      },
      maxLoanPeriodDays: 14,
      maxRenewals: 2,
      fineRatePerDay: 0.50,
      maxBooksPerMember: 10,
      reservationValidityDays: 7
    };
  }

  private loadUserPreferences(): void {
    // Load from localStorage or use defaults
    const savedPreferences = localStorage.getItem('userPreferences');
    
    if (savedPreferences) {
      this.userPreferences = JSON.parse(savedPreferences);
    } else {
      this.userPreferences = {
        theme: 'light',
        language: 'en',
        emailNotifications: true,
        smsNotifications: false,
        pushNotifications: true,
        autoRenewLoans: false
      };
    }
    
    // Apply loaded preferences
    this.theme$.next(this.userPreferences.theme);
    this.language$.next(this.userPreferences.language);
  }

  /**
   * Get library settings
   */
  getLibrarySettings(): LibrarySettings {
    return { ...this.settings };
  }

  /**
   * Update opening hours
   */
  updateOpeningHours(hours: Partial<OpeningHours>): void {
    this.settings.openingHours = {
      ...this.settings.openingHours,
      ...hours
    };
    console.log('Opening hours updated:', this.settings.openingHours);
  }

  /**
   * Get fine rate per day
   */
  getFineRate(): number {
    return this.settings.fineRatePerDay;
  }

  /**
   * Update fine rate
   */
  updateFineRate(rate: number): void {
    if (rate < 0) {
      throw new Error('Fine rate cannot be negative');
    }
    this.settings.fineRatePerDay = rate;
    console.log('Fine rate updated to:', rate);
  }

  /**
   * Get maximum loan period in days
   */
  getMaxLoanPeriod(): number {
    return this.settings.maxLoanPeriodDays;
  }

  /**
   * Update maximum loan period
   */
  updateMaxLoanPeriod(days: number): void {
    if (days < 1) {
      throw new Error('Loan period must be at least 1 day');
    }
    this.settings.maxLoanPeriodDays = days;
  }

  /**
   * Get current theme
   */
  getCurrentTheme(): Theme {
    return this.theme$.value;
  }

  /**
   * Get theme as observable
   */
  getTheme$(): Observable<Theme> {
    return this.theme$.asObservable();
  }

  /**
   * Set application theme
   */
  setTheme(theme: Theme): void {
    this.theme$.next(theme);
    this.userPreferences.theme = theme;
    this.saveUserPreferences();
    
    // Apply theme to document
    document.documentElement.setAttribute('data-theme', theme);
    console.log('Theme changed to:', theme);
  }

  /**
   * Get current language
   */
  getCurrentLanguage(): Language {
    return this.language$.value;
  }

  /**
   * Get language as observable
   */
  getLanguage$(): Observable<Language> {
    return this.language$.asObservable();
  }

  /**
   * Set application language
   */
  setLanguage(language: Language): void {
    this.language$.next(language);
    this.userPreferences.language = language;
    this.saveUserPreferences();
    console.log('Language changed to:', language);
  }

  /**
   * Get user preferences
   */
  getUserPreferences(): UserPreferences {
    return { ...this.userPreferences };
  }

  /**
   * Update user preferences
   */
  updateUserPreferences(preferences: Partial<UserPreferences>): void {
    this.userPreferences = {
      ...this.userPreferences,
      ...preferences
    };
    
    if (preferences.theme) {
      this.theme$.next(preferences.theme);
    }
    if (preferences.language) {
      this.language$.next(preferences.language);
    }
    
    this.saveUserPreferences();
  }

  /**
   * Save user preferences to localStorage
   */
  private saveUserPreferences(): void {
    localStorage.setItem('userPreferences', JSON.stringify(this.userPreferences));
  }

  /**
   * Clear all caches
   */
  clearAllCaches(): void {
    this.cacheTimestamps.clear();
    console.log('All caches cleared from LibraryConfigService');
    
    // Notify other services to clear their caches
    this.broadcastCacheClear();
  }

  /**
   * Broadcast cache clear event
   */
  private broadcastCacheClear(): void {
    // This would typically use an event bus or RxJS subject
    // to notify other services
    window.dispatchEvent(new CustomEvent('clear-all-caches'));
  }

  /**
   * Check if library is currently open
   */
  isLibraryOpen(): boolean {
    const now = new Date();
    const dayOfWeek = now.toLocaleLowerCase().substring(0, 3);
    const currentTime = now.toTimeString().substring(0, 5);
    
    const todayHours = this.settings.openingHours[dayOfWeek];
    if (!todayHours) return false;
    
    return currentTime >= todayHours.open && currentTime < todayHours.close;
  }

  /**
   * Calculate fine for overdue book
   */
  calculateFine(daysOverdue: number): number {
    if (daysOverdue <= 0) return 0;
    return daysOverdue * this.settings.fineRatePerDay;
  }

  /**
   * Get singleton instance
   */
  static getInstance(): LibraryConfigService {
    if (!LibraryConfigService.instance) {
      LibraryConfigService.instance = new LibraryConfigService();
    }
    return LibraryConfigService.instance;
  }
}