import { NgModule } from '@angular/core';
import { BooksRoutingModule } from './books-routing.module';
import { SharedModule } from '@app/shared/shared.module';
import { BookListComponent } from './components/book-list/book-list.component';
import { BookDetailComponent } from './components/book-detail/book-detail.component';
import { DesignPatternsDemoComponent } from './components/design-patterns-demo/design-patterns-demo.component';
import { BookService } from './services/book.service';
import { InventoryService } from './services/inventory/inventory.service';
import { ReservationService } from './services/reservation/reservation.service';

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
  providers: [
    BookService,
    InventoryService,
    ReservationService
  ]
})
export class BooksModule { }