import type { Locale } from 'ssac'

interface Caption {
  eyebrow: string
  headline: string
  subhead: string
}

type Messages = Record<'today' | 'forecast' | 'alerts', Caption> & { tagline: string }

export const messages: Record<Locale, Messages> = {
  'en-US': {
    today: { eyebrow: 'TODAY', headline: 'Know the tide before you go', subhead: 'High and low water at a glance' },
    forecast: { eyebrow: 'FORECAST', headline: 'Plan the whole week', subhead: 'Seven days of tides, wind and swell' },
    alerts: { eyebrow: 'ALERTS', headline: 'Never miss low tide', subhead: 'A nudge an hour before the water turns' },
    tagline: 'Tides, made simple',
  },
  ko: {
    today: { eyebrow: '오늘', headline: '나가기 전에 물때 확인', subhead: '만조와 간조를 한눈에 보여 줘요' },
    forecast: { eyebrow: '예보', headline: '일주일을 미리 계획해요', subhead: '7일간의 물때, 바람, 너울' },
    alerts: { eyebrow: '알림', headline: '간조를 놓치지 마세요', subhead: '물이 바뀌기 한 시간 전에 알려 줘요' },
    tagline: '물때를 쉽게',
  },
}
