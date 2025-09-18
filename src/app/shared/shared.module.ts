import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SearchComponent } from './components/search/search.component';
import { DateFormatPipe } from './pipes/date-format.pipe';
import { HighlightDirective } from './directives/highlight.directive';

@NgModule({
  declarations: [
    SearchComponent,
    DateFormatPipe,
    HighlightDirective
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule
  ],
  exports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SearchComponent,
    DateFormatPipe,
    HighlightDirective
  ]
})
export class SharedModule { }