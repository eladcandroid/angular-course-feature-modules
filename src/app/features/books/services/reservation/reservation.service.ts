import { Injectable } from '@angular/core';
import { Observable, of, BehaviorSubject } from 'rxjs';

export interface Reservation {
  id: string;
  bookId: string;
  memberId: string;
  reservationDate: Date;
  expiryDate: Date;
  status: 'active' | 'fulfilled' | 'expired' | 'cancelled';
}

export interface WaitlistEntry {
  id: string;
  bookId: string;
  memberId: string;
  position: number;
  dateAdded: Date;
}

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private reservations: Map<string, Reservation> = new Map();
  private waitlist: Map<string, WaitlistEntry[]> = new Map();
  private nextReservationId = 1;
  private nextWaitlistId = 1;

  private reservations$ = new BehaviorSubject<Reservation[]>([]);

  constructor() {
    this.initializeReservations();
  }

  private initializeReservations(): void {
    // Sample reservation data
    const sampleReservation: Reservation = {
      id: '1',
      bookId: '1',
      memberId: 'member1',
      reservationDate: new Date(),
      expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      status: 'active'
    };
    this.reservations.set(sampleReservation.id, sampleReservation);
    this.updateReservationsSubject();
  }

  createReservation(bookId: string, memberId: string): Observable<Reservation> {
    const reservation: Reservation = {
      id: String(this.nextReservationId++),
      bookId,
      memberId,
      reservationDate: new Date(),
      expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      status: 'active'
    };
    
    this.reservations.set(reservation.id, reservation);
    this.updateReservationsSubject();
    return of(reservation);
  }

  getReservation(reservationId: string): Observable<Reservation | undefined> {
    return of(this.reservations.get(reservationId));
  }

  getActiveReservations(memberId?: string): Observable<Reservation[]> {
    const allReservations = Array.from(this.reservations.values());
    const activeReservations = allReservations.filter(r => r.status === 'active');
    
    if (memberId) {
      return of(activeReservations.filter(r => r.memberId === memberId));
    }
    return of(activeReservations);
  }

  addToWaitlist(bookId: string, memberId: string): Observable<WaitlistEntry> {
    const bookWaitlist = this.waitlist.get(bookId) || [];
    
    const entry: WaitlistEntry = {
      id: String(this.nextWaitlistId++),
      bookId,
      memberId,
      position: bookWaitlist.length + 1,
      dateAdded: new Date()
    };
    
    bookWaitlist.push(entry);
    this.waitlist.set(bookId, bookWaitlist);
    
    return of(entry);
  }

  getWaitlistPosition(bookId: string, memberId: string): Observable<number> {
    const bookWaitlist = this.waitlist.get(bookId) || [];
    const entry = bookWaitlist.find(e => e.memberId === memberId);
    return of(entry ? entry.position : -1);
  }

  cancelReservation(reservationId: string): Observable<boolean> {
    const reservation = this.reservations.get(reservationId);
    if (reservation) {
      reservation.status = 'cancelled';
      this.updateReservationsSubject();
      return of(true);
    }
    return of(false);
  }

  private updateReservationsSubject(): void {
    this.reservations$.next(Array.from(this.reservations.values()));
  }
}