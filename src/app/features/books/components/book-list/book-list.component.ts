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
        <tbody>