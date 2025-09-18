// Factory Pattern: Creates objects without specifying exact classes

export interface Notification {
  type: string;
  message: string;
  duration: number;
  show(): void;
}

export class SuccessNotification implements Notification {
  type = 'success';
  
  constructor(public message: string, public duration: number = 3000) {}
  
  show(): void {
    console.log(`✅ SUCCESS: ${this.message}`);
    // In a real app, this would integrate with a toast service
  }
}

export class ErrorNotification implements Notification {
  type = 'error';
  
  constructor(public message: string, public duration: number = 5000) {}
  
  show(): void {
    console.log(`❌ ERROR: ${this.message}`);
    // In a real app, this would integrate with a toast service
  }
}

export class WarningNotification implements Notification {
  type = 'warning';
  
  constructor(public message: string, public duration: number = 4000) {}
  
  show(): void {
    console.log(`⚠️ WARNING: ${this.message}`);
    // In a real app, this would integrate with a toast service
  }
}

export class InfoNotification implements Notification {
  type = 'info';
  
  constructor(public message: string, public duration: number = 3000) {}
  
  show(): void {
    console.log(`ℹ️ INFO: ${this.message}`);
    // In a real app, this would integrate with a toast service
  }
}