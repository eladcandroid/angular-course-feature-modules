import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Lending } from '../models/lending.model';

@Injectable()
export class LendingService {
  private apiUrl = '/api/lending';

  constructor(private http: HttpClient) {}

  createLoan(lending: Partial<Lending>): Observable<Lending> {
    return this.http.post<Lending>(this.apiUrl, lending);
  }

  returnBook(lendingId: string): Observable<Lending> {
    return this.http.patch<Lending>(`${this.apiUrl}/${lendingId}/return`, {});
  }

  getActiveLoans(): Observable<Lending[]> {
    return this.http.get<Lending[]>(`${this.apiUrl}/active`);
  }

  getOverdueLoans(): Observable<Lending[]> {
    return this.http.get<Lending[]>(`${this.apiUrl}/overdue`);
  }

  getLoanHistory(memberId?: string): Observable<Lending[]> {
    const url = memberId ? `${this.apiUrl}/history/${memberId}` : `${this.apiUrl}/history`;
    return this.http.get<Lending[]>(url);
  }
}