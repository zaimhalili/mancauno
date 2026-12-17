export function getUserFacingError(error, fallback, context, knownMessages = {}) {
  const message = typeof error?.message === 'string' ? error.message : ''
  if (Object.prototype.hasOwnProperty.call(knownMessages, message)) {
    return new Error(knownMessages[message])
  }

  console.error(context, error)
  return new Error(fallback)
}
