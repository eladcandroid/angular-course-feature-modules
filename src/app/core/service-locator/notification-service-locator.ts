// Notification Service Locator - Implements the Service Locator Pattern
import { Injectable, Injector } from '@angular/core';
import { Observable, of, from } from 'rxjs';
import { map } from 'rxjs/operators';

export interface NotificationProvider {
  name: string;
  type: 'email' | 'sms' | 'push' | 'in-app';
  isAvailable(): boolean;
  send(recipient: string, subject: string, message: string, data?: any): Observable<boolean>;
  sendBulk(notifications: NotificationRequest[]): Observable<boolean[]>;
}

export interface NotificationRequest {
  recipient: string;
  subject: string;
  message: string;
  data?: any;
}

export interface NotificationResult {
  success: boolean;
  provider: string;
  timestamp: Date;
  error?: string;
}

export interface NotificationPreferences {
  email: boolean;
  sms: boolean;
  push: boolean;
  inApp: boolean;
  quietHoursStart?: string; // HH:mm format
  quietHoursEnd?: string;
}

export interface BulkNotification {
  type: string;
  recipients: string[];
  template: string;
  data: any;
}

/**
 * SERVICE LOCATOR PATTERN Implementation
 * Dynamically manages notification providers and routes notifications
 * based on user preferences and provider availability.
 */
@Injectable({
  providedIn: 'root'
})
export class NotificationServiceLocator {
  private static instance: NotificationServiceLocator;
  private providers = new Map<string, NotificationProvider>();
  private userPreferences = new Map<string, NotificationPreferences>();
  private templates = new Map<string, string>();

  constructor(private injector: Injector) {
    NotificationServiceLocator.instance = this;
    console.log('NotificationServiceLocator initialized');
    
    this.initializeDefaultProviders();
    this.loadTemplates();
  }
  private initializeDefaultProviders(): void {
    // Register default providers
    this.registerProvider('email', new EmailNotificationProvider());
    this.registerProvider('sms', new SmsNotificationProvider());
    this.registerProvider('push', new PushNotificationProvider());
    this.registerProvider('in-app', new InAppNotificationProvider());
  }

  private loadTemplates(): void {
    // Load notification templates
    this.templates.set('book-due', 'Your book "{title}" is due on {dueDate}');
    this.templates.set('book-available', 'The book "{title}" you reserved is now available');
    this.templates.set('reservation-expiry', 'Your reservation for "{title}" will expire on {expiryDate}');
    this.templates.set('welcome', 'Welcome to {libraryName}! Your member ID is {memberId}');
    this.templates.set('fine-reminder', 'You have an outstanding fine of ${amount}');
  }

  /**
   * Register a notification provider
   */
  registerProvider(type: string, provider: NotificationProvider): void {
    if (this.providers.has(type)) {
      console.warn(`Provider ${type} already registered, replacing...`);
    }
    
    this.providers.set(type, provider);
    console.log(`Notification provider registered: ${type}`);
  }

  /**
   * Get a specific provider
   */
  getProvider(type: string): NotificationProvider | undefined {
    return this.providers.get(type);
  }

  /**
   * Get all available providers
   */
  getAvailableProviders(): string[] {
    return Array.from(this.providers.entries())
      .filter(([_, provider]) => provider.isAvailable())
      .map(([type, _]) => type);
  }

  /**
   * Send notification through specific provider
   */
  sendNotification(
    type: string,
    recipient: string,
    template: string,
    data: any
  ): Observable<boolean> {
    const provider = this.providers.get(type);
    
    if (!provider) {
      console.error(`Provider ${type} not found`);
      return of(false);
    }
    
    if (!provider.isAvailable()) {
      console.warn(`Provider ${type} is not available, trying fallback...`);
      return this.sendWithFallback(recipient, template, data);
    }
    
    const message = this.processTemplate(template, data);
    const subject = data.subject || 'Library Notification';
    
    return provider.send(recipient, subject, message, data);
  }

  /**
   * Send notification with fallback mechanism
   */
  private sendWithFallback(
    recipient: string,
    template: string,
    data: any
  ): Observable<boolean> {
    const availableProviders = this.getAvailableProviders();
    
    if (availableProviders.length === 0) {
      console.error('No notification providers available');
      return of(false);
    }
    
    // Try providers in order of preference
    const preferenceOrder = ['email', 'push', 'sms', 'in-app'];
    const provider = preferenceOrder
      .filter(type => availableProviders.includes(type))[0];
    
    if (provider) {
      return this.sendNotification(provider, recipient, template, data);
    }
    
    return of(false);
  }

  /**
   * Send bulk notifications
   */
  sendBulkNotifications(
    notifications: BulkNotification[]
  ): Observable<NotificationResult[]> {
    const results: Observable<NotificationResult>[] = [];
    
    for (const notification of notifications) {
      for (const recipient of notification.recipients) {
        const result$ = this.sendNotification(
          notification.type,
          recipient,
          notification.template,
          notification.data
        ).pipe(
          map(success => ({
            success,
            provider: notification.type,
            timestamp: new Date(),
            error: success ? undefined : 'Failed to send notification'
          }))
        );
        
        results.push(result$);
      }
    }
    
    return from(Promise.all(results.map(r => r.toPromise())));
  }

  /**
   * Process template with data
   */
  private processTemplate(template: string, data: any): string {
    let message = this.templates.get(template) || template;
    
    // Replace placeholders with actual data
    Object.keys(data).forEach(key => {
      const placeholder = `{${key}}`;
      message = message.replace(new RegExp(placeholder, 'g'), data[key]);
    });
    
    return message;
  }

  /**
   * Set user notification preferences
   */
  setUserNotificationPreferences(
    userId: string,
    preferences: NotificationPreferences
  ): void {
    this.userPreferences.set(userId, preferences);
    console.log(`Notification preferences set for user ${userId}:`, preferences);
  }

  /**
   * Get user notification preferences
   */
  getUserNotificationPreferences(userId: string): NotificationPreferences | undefined {
    return this.userPreferences.get(userId);
  }

  /**
   * Check if user wants this type of notification
   */
  private shouldSendToUser(userId: string, type: string): boolean {
    const preferences = this.userPreferences.get(userId);
    
    if (!preferences) {
      return true; // Default to sending if no preferences set
    }
    
    // Check quiet hours
    if (this.isInQuietHours(preferences)) {
      return false;
    }
    
    // Check specific notification type preference
    switch (type) {
      case 'email': return preferences.email;
      case 'sms': return preferences.sms;
      case 'push': return preferences.push;
      case 'in-app': return preferences.inApp;
      default: return false;
    }
  }

  /**
   * Check if current time is in user's quiet hours
   */
  private isInQuietHours(preferences: NotificationPreferences): boolean {
    if (!preferences.quietHoursStart || !preferences.quietHoursEnd) {
      return false;
    }
    
    const now = new Date();
    const currentTime = now.toTimeString().substring(0, 5);
    
    return currentTime >= preferences.quietHoursStart && 
           currentTime < preferences.quietHoursEnd;
  }

  /**
   * Get service locator instance
   */
  static getInstance(): NotificationServiceLocator {
    if (!NotificationServiceLocator.instance) {
      throw new Error('NotificationServiceLocator not initialized');
    }
    return NotificationServiceLocator.instance;
  }
}// Email Notification Provider
export class EmailNotificationProvider implements NotificationProvider {
  name = 'Email Notifications';
  type: 'email' = 'email';
  
  isAvailable(): boolean {
    // Check if email service is configured
    return true;
  }
  
  send(
    recipient: string,
    subject: string,
    message: string,
    data?: any
  ): Observable<boolean> {
    console.log(`Sending email to ${recipient}`);
    console.log(`Subject: ${subject}`);
    console.log(`Message: ${message}`);
    
    // Simulate email API call
    return new Observable(observer => {
      setTimeout(() => {
        observer.next(true);
        observer.complete();
      }, 500);
    });
  }
  
  sendBulk(notifications: NotificationRequest[]): Observable<boolean[]> {
    const results = notifications.map(n => 
      this.send(n.recipient, n.subject, n.message, n.data)
    );
    
    return from(Promise.all(results.map(r => r.toPromise())));
  }
}

// SMS Notification Provider
export class SmsNotificationProvider implements NotificationProvider {
  name = 'SMS Notifications';
  type: 'sms' = 'sms';
  
  isAvailable(): boolean {
    // Check if SMS service is configured
    // In real app, would check if API keys are present
    return true;
  }
  
  send(
    recipient: string,
    subject: string,
    message: string,
    data?: any
  ): Observable<boolean> {
    console.log(`Sending SMS to ${recipient}`);
    console.log(`Message: ${message.substring(0, 160)}`); // SMS limit
    
    // Simulate SMS API call (e.g., Twilio)
    return new Observable(observer => {
      setTimeout(() => {
        observer.next(true);
        observer.complete();
      }, 300);
    });
  }
  
  sendBulk(notifications: NotificationRequest[]): Observable<boolean[]> {
    const results = notifications.map(n => 
      this.send(n.recipient, n.subject, n.message, n.data)
    );
    
    return from(Promise.all(results.map(r => r.toPromise())));
  }
}

// Push Notification Provider
export class PushNotificationProvider implements NotificationProvider {
  name = 'Push Notifications';
  type: 'push' = 'push';
  
  isAvailable(): boolean {
    // Check if browser supports notifications
    return 'Notification' in window && Notification.permission === 'granted';
  }
  
  send(
    recipient: string,
    subject: string,
    message: string,
    data?: any
  ): Observable<boolean> {
    console.log(`Sending push notification to ${recipient}`);
    
    if (!this.isAvailable()) {
      return of(false);
    }
    
    // Create browser notification
    return new Observable(observer => {
      try {
        const notification = new Notification(subject, {
          body: message,
          icon: '/assets/icons/book-icon.png',
          badge: '/assets/icons/badge-icon.png',
          data: data
        });
        
        notification.onclick = () => {
          console.log('Notification clicked');
          window.focus();
          notification.close();
        };
        
        observer.next(true);
        observer.complete();
      } catch (error) {
        console.error('Failed to send push notification:', error);
        observer.next(false);
        observer.complete();
      }
    });
  }
  
  sendBulk(notifications: NotificationRequest[]): Observable<boolean[]> {
    const results = notifications.map(n => 
      this.send(n.recipient, n.subject, n.message, n.data)
    );
    
    return from(Promise.all(results.map(r => r.toPromise())));
  }
}

// In-App Notification Provider
export class InAppNotificationProvider implements NotificationProvider {
  name = 'In-App Notifications';
  type: 'in-app' = 'in-app';
  private notifications: any[] = [];
  
  isAvailable(): boolean {
    // In-app notifications are always available
    return true;
  }
  
  send(
    recipient: string,
    subject: string,
    message: string,
    data?: any
  ): Observable<boolean> {
    console.log(`Creating in-app notification for ${recipient}`);
    
    const notification = {
      id: Date.now(),
      recipient,
      subject,
      message,
      timestamp: new Date(),
      read: false,
      data
    };
    
    this.notifications.push(notification);
    
    // Dispatch event for in-app notification component
    window.dispatchEvent(new CustomEvent('in-app-notification', {
      detail: notification
    }));
    
    return of(true);
  }
  
  sendBulk(notifications: NotificationRequest[]): Observable<boolean[]> {
    const results = notifications.map(n => 
      this.send(n.recipient, n.subject, n.message, n.data)
    );
    
    return from(Promise.all(results.map(r => r.toPromise())));
  }
  
  getNotifications(): any[] {
    return [...this.notifications];
  }
  
  markAsRead(notificationId: number): void {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
    }
  }
  
  clearNotifications(): void {
    this.notifications = [];
  }
}