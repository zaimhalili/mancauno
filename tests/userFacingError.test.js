import assert from 'node:assert/strict'
import test from 'node:test'
import { getUserFacingError } from '../src/lib/userFacingError.js'

test('hides database details behind a friendly message and logs the error', () => {
  const databaseError = new Error('permission denied for table post_partita')
  const originalConsoleError = console.error
  const logged = []
  console.error = (...args) => logged.push(args)

  try {
    const userError = getUserFacingError(
      databaseError,
      'We could not load matches. Please try again.',
      'Failed to load match feed',
    )

    assert.equal(userError.message, 'We could not load matches. Please try again.')
    assert.equal(logged[0][0], 'Failed to load match feed')
    assert.equal(logged[0][1], databaseError)
  } finally {
    console.error = originalConsoleError
  }
})

test('explains a missing database function and logs it only once', () => {
  const missingFunction = {
    code: 'PGRST202',
    message: 'RPC function lista_chats_corrente is not available in the schema cache',
  }
  const originalConsoleError = console.error
  const logged = []
  console.error = (...args) => logged.push(args)

  try {
    const firstError = getUserFacingError(missingFunction, 'Fallback', 'Missing chat RPC')
    const repeatedError = getUserFacingError(missingFunction, 'Fallback', 'Missing chat RPC')

    assert.equal(
      firstError.message,
      'This feature is unavailable until the latest database migration is applied.',
    )
    assert.equal(repeatedError.message, firstError.message)
    assert.equal(logged.length, 1)
    assert.equal(logged[0][0], 'Missing chat RPC')
  } finally {
    console.error = originalConsoleError
  }
})
