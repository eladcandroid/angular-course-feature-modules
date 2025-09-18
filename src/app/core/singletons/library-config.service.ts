import { Injectable } from '@angular/core';

// Singleton Pattern: Ensures only one instance exists
@Injectable({
  providedIn: 'root' // This ensures Angular creates only one instance
})
export class LibraryConfigService {
  private static instance: LibraryConfigService;
  private config: { [key: string]: any } = {
    maxBooksPerUser: 5,
    loanDurationDays: 14,
    renewalAllowed: true,
    finePerDay: 0.50,
    libraryName: 'Advanced Angular Library',
    openingHours: {
      monday: '9:00-18:00',
      tuesday: '9:00-18:00',
      wednesday: '9:00-20:00',
      thursday: '9:00-18:00',
      friday: '9:00-16:00',
      saturday: '10:00-14:00',
      sunday: 'Closed'
    }
  };

  constructor() {
    // Ensure only one instance is created
    if (LibraryConfigService.instance) {
      return LibraryConfigService.instance;
    }
    LibraryConfigService.instance = this;
  }

  // Static method to get the singleton instance
  static getInstance(): LibraryConfigService {
    if (!LibraryConfigService.instance) {
      LibraryConfigService.instance = new LibraryConfigService();
    }
    return LibraryConfigService.instance;
  }

  getConfig(key: string): any {
    return this.config[key];
  }

  setConfig(key: string, value: any): void {
    this.config[key] = value;
  }

  getAllConfigs(): { [key: string]: any } {
    return { ...this.config };
  }
}