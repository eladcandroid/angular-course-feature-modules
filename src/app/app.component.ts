import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <div class="app-container">
      <header class="app-header">
        <h1>📚 Library Management System</h1>
        <nav>
          <a routerLink="/books" routerLinkActive="active">Books</a>
          <a routerLink="/members" routerLinkActive="active">Members</a>
          <a routerLink="/lending" routerLinkActive="active">Lending</a>
          <a routerLink="/books/patterns-demo" routerLinkActive="active">Design Patterns Demo</a>
        </nav>
      </header>
      <main class="app-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .app-header {
      background-color: #3f51b5;
      color: white;
      padding: 20px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.1);
    }
    .app-header h1 {
      margin: 0;
      margin-bottom: 10px;
    }
    nav {
      display: flex;
      gap: 20px;
    }
    nav a {
      color: white;
      text-decoration: none;
      padding: 8px 16px;
      border-radius: 4px;
      transition: background-color 0.3s;
    }
    nav a:hover {
      background-color: rgba(255,255,255,0.1);
    }
    nav a.active {
      background-color: rgba(255,255,255,0.2);
    }
    .app-content {
      flex: 1;
      padding: 20px;
    }
  `]
})
export class AppComponent {
  title = 'angular-library-management';
}