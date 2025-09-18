import { NgModule } from '@angular/core';
import { BooksRoutingModule } from './books-routing.module';
import { SharedModule } from '@app/shared/shared.module';
import { BookListComponent } from './components/book-list/book-list.component';
import { BookDetailComponent } from './components/book-detail/book-detail.component';
import { DesignPatternsDemoComponent } from './components/design-patterns-demo/design-patterns-demo.component';
import { BookService } from './services/book.service';

@NgModule({
  declarations: [
    BookListComponent,
    BookDetailComponent,
    DesignPatternsDemoComponent
  ],
  imports: [
    SharedModule,
    BooksRoutingModule
  ],
  providers: [BookService]
})
export class BooksModule { }