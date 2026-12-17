import assert from 'node:assert/strict'
import test from 'node:test'
import { notify, subscribeToNotifications } from '../src/lib/notifications.js'

test('logs errors to the console without publishing an in-app notification', () => {
  const notifications = []
  const logged = []
  const originalConsoleError = console.error
  const unsubscribe = subscribeToNotifications((notification) => notifications.push(notification))
  console.error = (...args) => logged.push(args)

  try {
    notify('Login is unavailable.')

    assert.deepEqual(notifications, [])
    assert.deepEqual(logged, [['[Mancauno]', 'Login is unavailable.']])
  } finally {
    unsubscribe()
    console.error = originalConsoleError
  }
})

test('publishes successful actions for the toast viewport', () => {
  const notifications = []
  const unsubscribe = subscribeToNotifications((notification) => notifications.push(notification))

  try {
    notify('Match joined.', 'success')

    assert.equal(notifications.length, 1)
    assert.equal(notifications[0].message, 'Match joined.')
    assert.equal(notifications[0].tone, 'success')
  } finally {
    unsubscribe()
  }
})
