import { Injectable } from '@angular/core';
import { 
  Notification,
  SuccessNotification,
  ErrorNotification,
  WarningNotification,
  InfoNotification
} from './notification-types';

// Factory Pattern: Creates different types of notifications
@Injectable({
  providedIn: 'root'
})
export class NotificationFactory {
  
  createNotification(type: string, message: string, duration?: number): Notification {
    switch (type) {
      case 'success':
        return new SuccessNotification(message, duration);
      case 'error':
        return new ErrorNotification(message, duration);
      case 'warning':
        return new WarningNotification(message, duration);
      case 'info':
        return new InfoNotification(message, duration);
      default:
        return new InfoNotification(message, duration);
    }
  }
  
  createSuccessNotification(message: string): Notification {
    return this.createNotification('success', message);
  }
  
  createErrorNotification(message: string): Notification {
    return this.createNotification('error', message);
  }
  
  createWarningNotification(message: string): Notification {
    return this.createNotification('warning', message);
  }
  
  createInfoNotification(message: string): Notification {
    return this.createNotification('info', message);
  }
}