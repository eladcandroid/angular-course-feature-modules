import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface InventoryItem {
  bookId: string;
  totalCopies: number;
  availableCopies: number;
  location: string;
  condition: 'new' | 'good' | 'fair' | 'poor';
  lastInventoryCheck: Date;
}

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private inventory: Map<string, InventoryItem> = new Map();

  constructor() {
    this.initializeInventory();
  }

  private initializeInventory(): void {
    // Sample inventory data
    this.inventory.set('1', {
      bookId: '1',
      totalCopies: 3,
      availableCopies: 2,
      location: 'Section A, Shelf 3',
      condition: 'good',
      lastInventoryCheck: new Date()
    });

    this.inventory.set('2', {
      bookId: '2',
      totalCopies: 2,
      availableCopies: 1,
      location: 'Section B, Shelf 1',
      condition: 'new',
      lastInventoryCheck: new Date()
    });
  }

  checkAvailability(bookId: string): Observable<boolean> {
    const item = this.inventory.get(bookId);
    return of(item ? item.availableCopies > 0 : false);
  }

  getInventoryItem(bookId: string): Observable<InventoryItem | undefined> {
    return of(this.inventory.get(bookId));
  }

  updateInventory(bookId: string, change: number): Observable<boolean> {
    const item = this.inventory.get(bookId);
    if (item) {
      item.availableCopies += change;
      return of(true);
    }
    return of(false);
  }

  getLocation(bookId: string): Observable<string> {
    const item = this.inventory.get(bookId);
    return of(item ? item.location : 'Unknown');
  }
}