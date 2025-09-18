import { Injectable } from '@angular/core';
import { Book } from '@app/features/books/models/book.model';
import { 
  SortingStrategy, 
  TitleSortingStrategy, 
  AuthorSortingStrategy, 
  YearSortingStrategy, 
  AvailabilitySortingStrategy 
} from './sorting-strategies';

// Strategy Pattern Context: Uses different sorting algorithms
@Injectable({
  providedIn: 'root'
})
export class BookSortingService {
  private strategies: Map<string, SortingStrategy> = new Map();
  private currentStrategy: SortingStrategy;

  constructor() {
    // Initialize available strategies
    this.strategies.set('title', new TitleSortingStrategy());
    this.strategies.set('author', new AuthorSortingStrategy());
    this.strategies.set('year', new YearSortingStrategy());
    this.strategies.set('availability', new AvailabilitySortingStrategy());
    
    // Set default strategy
    this.currentStrategy = this.strategies.get('title')!;
  }

  setStrategy(strategyName: string): void {
    const strategy = this.strategies.get(strategyName);
    if (strategy) {
      this.currentStrategy = strategy;
    }
  }

  getCurrentStrategy(): SortingStrategy {
    return this.currentStrategy;
  }

  sortBooks(books: Book[]): Book[] {
    // Create a copy to avoid mutating the original array
    return this.currentStrategy.sort([...books]);
  }

  getAvailableStrategies(): Array<{ key: string, name: string }> {
    const strategies: Array<{ key: string, name: string }> = [];
    this.strategies.forEach((strategy, key) => {
      strategies.push({ key, name: strategy.getName() });
    });
    return strategies;
  }
}