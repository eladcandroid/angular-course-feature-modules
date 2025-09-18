import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-search',
  template: `
    <div class="search-container">
      <input 
        type="text" 
        [(ngModel)]="searchTerm"
        (ngModelChange)="onSearchChange()"
        [placeholder]="placeholder"
        class="search-input"
      />
      <button (click)="onClear()" *ngIf="searchTerm">Clear</button>
    </div>
  `,
  styles: [`
    .search-container {
      display: flex;
      gap: 10px;
      margin: 20px 0;
    }
    .search-input {
      flex: 1;
      padding: 10px;      font-size: 16px;
      border: 1px solid #ddd;
      border-radius: 4px;
    }
  `]
})
export class SearchComponent {
  @Input() placeholder = 'Search...';
  @Output() search = new EventEmitter<string>();
  
  searchTerm = '';
  private searchSubject = new Subject<string>();

  constructor() {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(term => {
      this.search.emit(term);
    });
  }

  onSearchChange(): void {
    this.searchSubject.next(this.searchTerm);
  }

  onClear(): void {
    this.searchTerm = '';
    this.search.emit('');
  }
}