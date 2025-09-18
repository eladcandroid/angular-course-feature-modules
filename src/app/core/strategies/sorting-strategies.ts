import { Book } from '@app/features/books/models/book.model';

// Strategy Pattern: Defines a family of algorithms
export interface SortingStrategy {
  sort(books: Book[]): Book[];
  getName(): string;
}

export class TitleSortingStrategy implements SortingStrategy {
  sort(books: Book[]): Book[] {
    return books.sort((a, b) => a.title.localeCompare(b.title));
  }
  
  getName(): string {
    return 'Title (A-Z)';
  }
}

export class AuthorSortingStrategy implements SortingStrategy {
  sort(books: Book[]): Book[] {
    return books.sort((a, b) => a.author.localeCompare(b.author));
  }
  
  getName(): string {
    return 'Author (A-Z)';
  }
}

export class YearSortingStrategy implements SortingStrategy {
  sort(books: Book[]): Book[] {
    return books.sort((a, b) => b.publishYear - a.publishYear);
  }
  
  getName(): string {
    return 'Year (Newest First)';
  }
}

export class AvailabilitySortingStrategy implements SortingStrategy {
  sort(books: Book[]): Book[] {
    return books.sort((a, b) => {
      if (a.available && !b.available) return -1;
      if (!a.available && b.available) return 1;
      return 0;
    });
  }
  
  getName(): string {
    return 'Availability';
  }
}