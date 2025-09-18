import { NgModule } from '@angular/core';
import { LendingRoutingModule } from './lending-routing.module';
import { SharedModule } from '@app/shared/shared.module';
import { NewLoanComponent } from './components/new-loan/new-loan.component';
import { ReturnsComponent } from './components/returns/returns.component';
import { LendingService } from './services/lending.service';

@NgModule({
  declarations: [
    NewLoanComponent,
    ReturnsComponent
  ],
  imports: [
    SharedModule,
    LendingRoutingModule
  ],
  providers: [LendingService]
})
export class LendingModule { }