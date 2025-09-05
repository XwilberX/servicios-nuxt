export interface Notification {
  id: string | number
  type: 'success' | 'error' | 'warning' | 'info'
  title?: string
  message: string
  time: Date
  duration?: number
}

export interface NotificationOptions {
  type: 'success' | 'error' | 'warning' | 'info'
  title?: string
  message: string
  duration?: number
}

class NotificationStore {
  private listeners: ((notifications: Notification[]) => void)[] = []
  private notifications: Notification[] = []
  private lastId = 0

  subscribe(listener: (notifications: Notification[]) => void) {
    this.listeners.push(listener)
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener)
    }
  }

  private notify() {
    // Notify all listeners
    this.listeners.forEach(listener => listener(this.notifications))
  }

  // Add a notification
  addNotification({ type, title, message, duration = null }: NotificationOptions) {
    const id = ++this.lastId
    
    const notification: Notification = {
      id,
      type,
      title: title || '',
      message: message || title || '', // Fallback para compatibilidad
      time: new Date(),
      duration: duration || 3000
    }
    
    this.notifications.push(notification)
    this.notify()
    
    return id
  }

  // Remove a notification by id
  removeNotification(id: string | number) {
    this.notifications = this.notifications.filter(notification => notification.id !== id)
    this.notify()
  }

  // Show success notification (shorthand)
  success(message: string, duration = 3000) {
    return this.addNotification({ 
      type: 'success', 
      message, 
      duration
    })
  }
  
  // Show error notification (shorthand)
  error(message: string, duration = 5000) {
    return this.addNotification({ 
      type: 'error', 
      message, 
      duration
    })
  }
  
  // Show warning notification (shorthand)
  warning(message: string, duration = 4000) {
    return this.addNotification({ 
      type: 'warning', 
      message, 
      duration
    })
  }
  
  // Show info notification (shorthand)
  info(message: string, duration = 3000) {
    return this.addNotification({ 
      type: 'info', 
      message, 
      duration
    })
  }

  // Getter for notifications
  get notificationsList() {
    return this.notifications
  }
}

// Create a singleton instance
let notificationStore: NotificationStore | null = null

export const useNotificationStore = () => {
  if (!notificationStore) {
    notificationStore = new NotificationStore()
  }

  // Return reactive state and methods
  const notifications = ref<Notification[]>([])
  
  // Subscribe to store changes
  if (process.client) {
    onMounted(() => {
      const unsubscribe = notificationStore!.subscribe((updatedNotifications) => {
        notifications.value = [...updatedNotifications]
      })
      
      // Initial load
      notifications.value = [...notificationStore!.notificationsList]
      
      onUnmounted(() => {
        unsubscribe()
      })
    })
  }

  return {
    notifications: readonly(notifications),
    addNotification: (options: NotificationOptions) => notificationStore!.addNotification(options),
    removeNotification: (id: string | number) => notificationStore!.removeNotification(id),
    success: (message: string, duration?: number) => notificationStore!.success(message, duration),
    error: (message: string, duration?: number) => notificationStore!.error(message, duration),
    warning: (message: string, duration?: number) => notificationStore!.warning(message, duration),
    info: (message: string, duration?: number) => notificationStore!.info(message, duration),
    subscribe: (listener: (notifications: Notification[]) => void) => notificationStore!.subscribe(listener)
  }
}