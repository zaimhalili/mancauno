import { useEffect, useState } from 'react'
import { subscribeToNotifications } from '../lib/notifications'

function ToastViewport() {
  const [notification, setNotification] = useState(null)

  useEffect(() => {
    return subscribeToNotifications(setNotification)
  }, [])

  useEffect(() => {
    if (!notification) return undefined
    const timer = window.setTimeout(() => setNotification(null), 2500)
    return () => window.clearTimeout(timer)
  }, [notification])

  if (!notification) return null

  return (
    <div
      className="toast-enter fixed left-1/2 top-4 z-[1000] max-w-[calc(100vw-2rem)] rounded-xl bg-green-600 px-5 py-3 text-center text-sm font-semibold text-white"
      role="status"
    >
      {notification.message}
    </div>
  )
}

export default ToastViewport
