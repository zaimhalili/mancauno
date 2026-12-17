const loggedSchemaErrors = new Set()

export function getUserFacingError(error, fallback, context, knownMessages = {}) {
  const message = typeof error?.message === 'string' ? error.message : ''
  if (Object.prototype.hasOwnProperty.call(knownMessages, message)) {
    return new Error(knownMessages[message])
  }

  if (error?.code === 'PGRST202') {
    if (!loggedSchemaErrors.has(message)) {
      console.error(context, error)
      loggedSchemaErrors.add(message)
    }
    return new Error('This feature is unavailable until the latest database migration is applied.')
  }

  console.error(context, error)
  return new Error(fallback)
}
