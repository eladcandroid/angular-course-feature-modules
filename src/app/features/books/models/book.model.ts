export interface Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
  publisher: string;
  publishYear: number;
  category: string;
  available: boolean;
  totalCopies: number;
  availableCopies: number;
}