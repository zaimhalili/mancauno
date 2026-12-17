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
