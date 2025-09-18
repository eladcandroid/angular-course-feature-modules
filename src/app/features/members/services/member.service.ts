import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Member } from '../models/member.model';

@Injectable()
export class MemberService {
  private apiUrl = '/api/members';

  constructor(private http: HttpClient) {}

  getMembers(): Observable<Member[]> {
    // Simulated data
    return of([
      {
        id: '1',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@email.com',
        phone: '555-0100',
        membershipDate: new Date('2023-01-15'),
        membershipType: 'regular',
        status: 'active',
        borrowingHistory: [
          {
            bookId: '1',
            bookTitle: 'Effective TypeScript',
            borrowDate: new Date('2024-01-10'),
            dueDate: new Date('2024-01-24'),
            status: 'borrowed'
          }
        ]
      }
    ]);
  }

  getMember(id: string): Observable<Member | undefined> {
    return this.http.get<Member>(`${this.apiUrl}/${id}`);
  }

  updateMember(id: string, member: Partial<Member>): Observable<Member> {
    return this.http.patch<Member>(`${this.apiUrl}/${id}`, member);
  }
}