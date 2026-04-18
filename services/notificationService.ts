
import { Notification } from '../types';

export const createNotification = (title: string, message: string, type: Notification['type'] = 'SYSTEM') => {
  const stored = localStorage.getItem('ysi_notifications');
  const notifications: Notification[] = stored ? JSON.parse(stored) : [];
  
  const newNotif: Notification = {
    id: crypto.randomUUID(),
    type,
    title,
    message,
    timestamp: Date.now(),
    read: false
  };
  
  localStorage.setItem('ysi_notifications', JSON.stringify([newNotif, ...notifications]));
  // Dispatch custom event for real-time UI updates
  window.dispatchEvent(new Event('ysi_notifications_updated'));
};

export const getNotifications = (): Notification[] => {
  const stored = localStorage.getItem('ysi_notifications');
  return stored ? JSON.parse(stored) : [];
};

export const markAsRead = (id: string) => {
  const notifs = getNotifications().map(n => n.id === id ? { ...n, read: true } : n);
  localStorage.setItem('ysi_notifications', JSON.stringify(notifs));
  window.dispatchEvent(new Event('ysi_notifications_updated'));
};

export const clearNotifications = () => {
  localStorage.removeItem('ysi_notifications');
  window.dispatchEvent(new Event('ysi_notifications_updated'));
};
