import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'librarian' | 'member';
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser$: Observable<User | null>;

  constructor() {
    // Check for saved user or create default user for development
    const savedUser = localStorage.getItem('currentUser');
    const defaultUser: User = {
      id: '1',
      email: 'admin@library.com',
      name: 'Admin User',
      role: 'admin'
    };
    
    // Initialize with default user for development
    this.currentUserSubject = new BehaviorSubject<User | null>(savedUser ? JSON.parse(savedUser) : defaultUser);
    this.currentUser$ = this.currentUserSubject.asObservable();
    
    // Save default user if not exists
    if (!savedUser) {
      localStorage.setItem('currentUser', JSON.stringify(defaultUser));
    }
  }

  login(email: string, password: string): Observable<User> {
    // Simulate API call    return new Observable(observer => {
      setTimeout(() => {
        const user: User = {
          id: '1',
          email,
          name: 'John Doe',
          role: 'admin'
        };
        this.currentUserSubject.next(user);
        localStorage.setItem('currentUser', JSON.stringify(user));
        observer.next(user);
        observer.complete();
      }, 1000);
    });
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    return !!this.currentUserSubject.value;
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }
}