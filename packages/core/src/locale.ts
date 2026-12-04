import type { Store } from './format'

const tables: Record<Store, Record<string, string>> = {
  appStore: {
    ar: 'ar-SA',
    de: 'de-DE',
    en: 'en-US',
    'en-AU': 'en-AU',
    'en-CA': 'en-CA',
    'en-GB': 'en-GB',
    es: 'es-ES',
    'es-MX': 'es-MX',
    fr: 'fr-FR',
    'fr-CA': 'fr-CA',
    nb: 'no',
    nl: 'nl-NL',
    pt: 'pt-PT',
    'pt-BR': 'pt-BR',
    zh: 'zh-Hans',
    'zh-Hans': 'zh-Hans',
    'zh-Hant': 'zh-Hant',
    'zh-HK': 'zh-Hant',
    'zh-TW': 'zh-Hant',
  },
  googlePlay: {
    cs: 'cs-CZ',
    da: 'da-DK',
    de: 'de-DE',
    el: 'el-GR',
    en: 'en-US',
    'en-AU': 'en-AU',
    'en-CA': 'en-CA',
    'en-GB': 'en-GB',
    es: 'es-ES',
    'es-MX': 'es-419',
    fi: 'fi-FI',
    fr: 'fr-FR',
    'fr-CA': 'fr-CA',
    he: 'iw-IL',
    hi: 'hi-IN',
    hu: 'hu-HU',
    it: 'it-IT',
    ja: 'ja-JP',
    ko: 'ko-KR',
    nb: 'no-NO',
    nl: 'nl-NL',
    no: 'no-NO',
    pl: 'pl-PL',
    pt: 'pt-PT',
    'pt-BR': 'pt-BR',
    ru: 'ru-RU',
    sv: 'sv-SE',
    tr: 'tr-TR',
    zh: 'zh-CN',
    'zh-Hans': 'zh-CN',
    'zh-Hant': 'zh-TW',
    'zh-HK': 'zh-HK',
    'zh-TW': 'zh-TW',
  },
}

const rightToLeft = new Set(['ar', 'dv', 'fa', 'he', 'ku', 'ps', 'sd', 'ug', 'ur', 'yi'])

export type StoreLocales = Partial<Record<Store, Record<string, string>>>

function parse(locale: string) {
  const [language = '', ...subtags] = locale.split(/[-_]/)
  return {
    language: language.toLowerCase(),
    script: subtags.find((subtag) => /^[a-z]{4}$/i.test(subtag)),
    region: subtags.find((subtag) => /^([a-z]{2}|\d{3})$/i.test(subtag)),
  }
}

/** The code a store uses for a locale: `en` is `en-US`, and `es-MX` is `es-419` on Google Play. */
export function storeLocaleOf(locale: string, store: Store, overrides?: StoreLocales): string {
  const override = overrides?.[store]?.[locale]
  if (override !== undefined) {
    return override
  }
  const { language, script, region } = parse(locale)
  const table = tables[store]
  return table[`${language}-${region}`] ?? table[`${language}-${script}`] ?? table[language] ?? language
}

export function directionOf(locale: string): 'ltr' | 'rtl' {
  return rightToLeft.has(parse(locale).language) ? 'rtl' : 'ltr'
}
