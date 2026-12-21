import { LISTINGS } from '../data'
import { validateContact, validateSubscribe, validateValuation, validateViewing, type FieldErrors } from '../shared/validation'

export type ApiResult<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> }

const reference = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`

/**
 * This sample site has no server. Each route is checked in the browser with the
 * same validators the Worker used, then returns a demo success. Nothing is
 * stored or sent.
 */
export async function postJson<T = unknown>(url: string, body: unknown): Promise<ApiResult<T>> {
  const input = body && typeof body === 'object' ? (body as Record<string, unknown>) : {}
  let errors: FieldErrors = {}
  let prefix = ''

  if (url === '/api/viewings') {
    errors = validateViewing(input)
    if (!errors.listing && !LISTINGS.some((l) => l.slug === input.listing)) errors.listing = 'That home is no longer listed.'
    prefix = 'VW'
  } else if (url === '/api/contact') {
    errors = validateContact(input)
    prefix = 'EN'
  } else if (url === '/api/valuations') {
    errors = validateValuation(input)
    prefix = 'VL'
  } else if (url === '/api/subscribe') {
    errors = validateSubscribe(input)
  } else {
    return { ok: false, error: 'Something went wrong. Please try again.' }
  }

  await new Promise((resolve) => setTimeout(resolve, 300))
  if (Object.keys(errors).length) {
    return { ok: false, error: 'Please check the highlighted fields.', fieldErrors: errors }
  }
  return { ok: true, data: { ok: true, demo: true, reference: prefix ? reference(prefix) : undefined } as T }
}
