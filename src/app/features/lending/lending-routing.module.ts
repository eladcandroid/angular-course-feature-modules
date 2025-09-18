import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NewLoanComponent } from './components/new-loan/new-loan.component';
import { ReturnsComponent } from './components/returns/returns.component';
// import { AuthGuard } from '@app/core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    // canActivate: [AuthGuard], // Temporarily disabled for development
    children: [
      {
        path: 'new',
        component: NewLoanComponent
      },
      {
        path: 'returns',
        component: ReturnsComponent
      },
      {
        path: '',
        redirectTo: 'new',
        pathMatch: 'full'
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LendingRoutingModule { }