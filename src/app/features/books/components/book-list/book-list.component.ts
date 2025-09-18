import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BookService } from '../../services/book.service';
import { Book } from '../../models/book.model';

@Component({
  selector: 'app-book-list',
  template: `
    <div class="book-list-container">
      <h2>Library Books</h2>
      
      <app-search 
        placeholder="Search books..." 
        (search)="onSearch($event)">
      </app-search>

      <button class="btn-add" (click)="addBook()">Add New Book</button>

      <table class="book-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Author</th>
            <th>ISBN</th>
            <th>Category</th>
            <th>Available</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>          <tr *ngFor="let book of filteredBooks" 
              [appHighlight]="'#f0f0f0'">
            <td>{{ book.title }}</td>
            <td>{{ book.author }}</td>
            <td>{{ book.isbn }}</td>
            <td>{{ book.category }}</td>
            <td>
              <span [class.available]="book.available">
                {{ book.availableCopies }}/{{ book.totalCopies }}
              </span>
            </td>
            <td>
              <button (click)="viewDetails(book.id)">View</button>
              <button (click)="editBook(book.id)">Edit</button>
              <button (click)="deleteBook(book.id)" class="btn-delete">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .book-list-container {
      padding: 20px;
    }
    .book-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
    }    th, td {
      padding: 12px;
      text-align: left;
      border-bottom: 1px solid #ddd;
    }
    .available {
      color: green;
      font-weight: bold;
    }
    .btn-add {
      background-color: #4CAF50;
      color: white;
      padding: 10px 20px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    .btn-delete {
      background-color: #f44336;
      color: white;
      margin-left: 5px;
    }
  `]
})
export class BookListComponent implements OnInit {
  books: Book[] = [];
  filteredBooks: Book[] = [];

  constructor(
    private bookService: BookService,
    private router: Router
  ) {}
  ngOnInit(): void {
    this.loadBooks();
  }

  loadBooks(): void {
    this.bookService.getBooks().subscribe(books => {
      this.books = books;
      this.filteredBooks = books;
    });
  }

  onSearch(searchTerm: string): void {
    this.filteredBooks = this.books.filter(book =>
      book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.isbn.includes(searchTerm)
    );
  }

  viewDetails(id: string): void {
    this.router.navigate(['/books', id]);
  }

  editBook(id: string): void {
    this.router.navigate(['/books', id, 'edit']);
  }

  deleteBook(id: string): void {
    if (confirm('Are you sure you want to delete this book?')) {
      this.bookService.deleteBook(id).subscribe(() => {
        this.loadBooks();
      });
    }
  }

  addBook(): void {
    this.router.navigate(['/books/new']);
  }
}