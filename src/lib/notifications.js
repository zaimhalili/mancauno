const listeners = new Set()
let pendingNotification = null
let nextNotificationId = 0

export function notify(message, tone = 'error') {
  if (!message) return
  if (tone !== 'success') {
    console.error('[Mancauno]', message)
    return
  }

  const notification = { id: ++nextNotificationId, message, tone }
  if (listeners.size === 0) pendingNotification = notification
  for (const listener of listeners) listener(notification)
}

export function subscribeToNotifications(listener) {
  listeners.add(listener)
  if (pendingNotification) {
    listener(pendingNotification)
    pendingNotification = null
  }
  return () => listeners.delete(listener)
}
