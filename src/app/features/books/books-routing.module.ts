import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BookListComponent } from './components/book-list/book-list.component';
import { BookDetailComponent } from './components/book-detail/book-detail.component';
import { DesignPatternsDemoComponent } from './components/design-patterns-demo/design-patterns-demo.component';
// import { AuthGuard } from '@app/core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    // canActivate: [AuthGuard], // Temporarily disabled for development
    children: [
      {
        path: '',
        component: BookListComponent
      },
      {
        path: 'patterns-demo',
        component: DesignPatternsDemoComponent
      },
      {
        path: ':id',
        component: BookDetailComponent
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BooksRoutingModule { }