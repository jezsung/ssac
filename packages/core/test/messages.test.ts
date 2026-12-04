import { expect, test } from 'vitest'

import { checkMessages, localizeMessages, messageKeys, parseMessages } from '../src/messages'

const en = { today: { title: 'Today', subtitle: 'Now' }, tagline: 'Tides' }

test('parses nested strings and rejects anything else', () => {
  expect(parseMessages('messages/en-US.json', JSON.stringify(en))).toEqual(en)
  expect(() => parseMessages('messages/ko.json', '{')).toThrow("messages/ko.json isn't valid JSON")
  expect(() => parseMessages('messages/ko.json', '[]')).toThrow('must hold an object')
  expect(() => parseMessages('messages/ko.json', '{"today":{"count":3}}')).toThrow(
    'messages/ko.json: today.count must be a string',
  )
  expect(() => parseMessages('messages/ko.json', '{"list":["a"]}')).toThrow('list must be a string')
})

test('lists the dotted path of every string', () => {
  expect(messageKeys(en)).toEqual(['today.title', 'today.subtitle', 'tagline'])
})

test('reports nothing when there are no messages, or every locale has the same', () => {
  expect(checkMessages(['en-US', 'ko'], {})).toEqual([])
  expect(checkMessages(['en-US', 'ko'], { 'en-US': en, ko: en })).toEqual([])
})

test('reports missing files, missing and extra keys, and unknown locales', () => {
  expect(checkMessages(['en-US', 'ko'], { 'en-US': en })).toEqual(['messages/ko.json is missing. en-US has one.'])
  expect(checkMessages(['en-US', 'ko'], { ko: en })).toEqual([
    'messages/en-US.json is missing. It is the first locale, so it defines the messages.',
  ])
  expect(checkMessages(['en-US', 'ko'], { 'en-US': en, ko: { today: { title: '오늘' }, extra: 'x' }, fr: en })).toEqual(
    [
      "messages/fr.json isn't a locale in the config: en-US, ko.",
      'messages/ko.json is missing today.subtitle, tagline. en-US has it.',
      "messages/ko.json has extra, which messages/en-US.json doesn't.",
    ],
  )
})

test("a locale's messages take the reference's shape, and a missing one throws when read", () => {
  const ko = localizeMessages(en, { today: { title: '오늘' }, extra: 'x' }, 'ko') as typeof en
  expect(ko.today.title).toBe('오늘')
  expect('extra' in ko).toBe(false)
  expect(() => ko.today.subtitle).toThrow('No message today.subtitle for ko. Add it to messages/ko.json.')
  expect(() => ko.tagline).toThrow('No message tagline for ko')
  expect(() => (localizeMessages(en, undefined, 'ja') as typeof en).today.title).toThrow('for ja')
})
