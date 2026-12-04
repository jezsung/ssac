/** A locale's messages: strings, nested in objects to any depth. */
export interface Messages {
  [key: string]: string | Messages
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** Parses a `messages/<locale>.json` file. Throws when it holds anything but strings and nested objects. */
export function parseMessages(file: string, text: string): Messages {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch (error) {
    throw new Error(`${file} isn't valid JSON: ${error instanceof Error ? error.message : String(error)}`)
  }
  if (!isObject(parsed)) {
    throw new Error(`${file} must hold an object of messages.`)
  }
  const check = (value: Record<string, unknown>, path: string[]) => {
    for (const [key, child] of Object.entries(value)) {
      if (isObject(child)) {
        check(child, [...path, key])
      } else if (typeof child !== 'string') {
        throw new Error(`${file}: ${[...path, key].join('.')} must be a string or an object of strings.`)
      }
    }
  }
  check(parsed, [])
  return parsed as Messages
}

/** The dotted path of every string in the messages. */
export function messageKeys(messages: Messages, path: string[] = []): string[] {
  return Object.entries(messages).flatMap(([key, value]) =>
    typeof value === 'string' ? [[...path, key].join('.')] : messageKeys(value, [...path, key]),
  )
}

/**
 * Checks that every locale has the first locale's messages. The first locale's file is the reference: it types
 * `messages`, so a key that only another locale has can't be used.
 */
export function checkMessages(locales: string[], messages: Record<string, Messages>): string[] {
  const warnings: string[] = []
  for (const locale of Object.keys(messages)) {
    if (!locales.includes(locale)) {
      warnings.push(`messages/${locale}.json isn't a locale in the config: ${locales.join(', ')}.`)
    }
  }
  const [first, ...others] = locales
  if (first === undefined || !locales.some((locale) => messages[locale])) {
    return warnings
  }
  const reference = messages[first]
  if (!reference) {
    warnings.push(`messages/${first}.json is missing. It is the first locale, so it defines the messages.`)
    return warnings
  }
  const keys = messageKeys(reference)
  for (const locale of others) {
    const own = messages[locale]
    if (!own) {
      warnings.push(`messages/${locale}.json is missing. ${first} has one.`)
      continue
    }
    const has = new Set(messageKeys(own))
    const missing = keys.filter((key) => !has.has(key))
    if (missing.length > 0) {
      warnings.push(`messages/${locale}.json is missing ${missing.join(', ')}. ${first} has it.`)
    }
    const known = new Set(keys)
    const extra = [...has].filter((key) => !known.has(key))
    if (extra.length > 0) {
      warnings.push(`messages/${locale}.json has ${extra.join(', ')}, which messages/${first}.json doesn't.`)
    }
  }
  return warnings
}

/**
 * A locale's messages in the shape of the reference's. Reading a message the locale doesn't have throws, so only
 * the images that use it fail.
 */
export function localizeMessages(
  reference: Messages,
  own: Messages | undefined,
  locale: string,
  path: string[] = [],
): Messages {
  const result: Messages = {}
  for (const [key, value] of Object.entries(reference)) {
    const mine = own?.[key]
    const at = [...path, key]
    if (typeof value !== 'string') {
      result[key] = localizeMessages(value, typeof mine === 'object' ? mine : undefined, locale, at)
    } else if (typeof mine === 'string') {
      result[key] = mine
    } else {
      Object.defineProperty(result, key, {
        enumerable: true,
        get() {
          throw new Error(`No message ${at.join('.')} for ${locale}. Add it to messages/${locale}.json.`)
        },
      })
    }
  }
  return result
}
