import { NgModule } from '@angular/core';
import { MembersRoutingModule } from './members-routing.module';
import { SharedModule } from '@app/shared/shared.module';
import { MemberListComponent } from './components/member-list/member-list.component';
import { MemberDetailComponent } from './components/member-detail/member-detail.component';
import { MemberService } from './services/member.service';

@NgModule({
  declarations: [
    MemberListComponent,
    MemberDetailComponent
  ],
  imports: [
    SharedModule,
    MembersRoutingModule
  ],
  providers: [MemberService]
})
export class MembersModule { }