// Posts made from the clinic's own material: real client testimonials and
// real before and after photos. Nothing is generated, so they cost nothing
// and are ready at once.
import { BASE_TAGS, CTA_LINE, DISCLAIMER } from './ideas.js'
import { RESULTS } from './results.js'
import { TESTIMONIALS } from './testimonials.js'

export const REAL_FOCUS = {
  testimonials: 'Client testimonials',
  results: 'Before & after',
}

const [MEDSPA, LOCAL, BRAND] = BASE_TAGS
const TREATMENT_TAG = {
  'Lip filler': '#LipFiller',
  HydraFacial: '#HydraFacial',
  'Laser treatments': '#LaserTreatment',
  Botox: '#Botox',
  'Botox + Juvéderm': '#Juvederm',
  Microneedling: '#Microneedling',
  SculpSure: '#SculpSure',
  TempSure: '#TempSure',
  'Double chin': '#DoubleChin',
  Jawline: '#JawlineContouring',
}
const tags = (second, treatment) => [MEDSPA, second, TREATMENT_TAG[treatment] || '#Skincare', LOCAL, BRAND].join(' ')

function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Recently used items go to the back, so each batch shows new ones first.
const RECENT = 'ethereal-recent-real'
function fresh(list) {
  let recent = []
  try {
    recent = JSON.parse(localStorage.getItem(RECENT) || '[]')
  } catch {}
  const s = shuffle(list)
  return [...s.filter((x) => !recent.includes(x.id)), ...s.filter((x) => recent.includes(x.id))]
}
function remember(ids) {
  try {
    const recent = JSON.parse(localStorage.getItem(RECENT) || '[]')
    localStorage.setItem(RECENT, JSON.stringify([...ids, ...recent.filter((x) => !ids.includes(x))].slice(0, 30)))
  } catch {}
}

const quoteCaption = (t) =>
  [`“${t.quote}”`, `– ${t.name}${t.treatment ? `, ${t.treatment}` : ''}`, '', 'Thank you for trusting us.', '', CTA_LINE, '', tags('#ClientReviews', t.treatment)].join('\n')

const resultCaption = (r) =>
  [`Real results from our clinic. ${r.note}.`, '', 'Every photo is a real Ethereal client.', '', DISCLAIMER, '', CTA_LINE, '', tags('#BeforeAndAfter', r.treatment)].join('\n')

function testimonialIdea(t) {
  return {
    id: `t-${t.id}`,
    kind: 'testimonials',
    service: 'Client testimonials',
    pillar: 'trust',
    headline: t.pull,
    sub: `${t.name}${t.treatment ? ` · ${t.treatment}` : ''}`,
    hook: 'In their words',
    testimonial: t,
    slides: [],
    tags: [],
    fullCaption: quoteCaption(t),
  }
}

function resultIdea(r) {
  return {
    id: `b-${r.id}`,
    kind: 'results',
    service: 'Before & after',
    pillar: 'trust',
    headline: `${r.treatment} results`,
    sub: r.note,
    hook: 'Real results',
    result: r,
    slides: [],
    tags: [],
    fullCaption: resultCaption(r),
  }
}

// Options for one batch. Posts: one testimonial or one result each.
// Carousels: a cover, three testimonials or three results of the same
// treatment, and the booking slide.
export function realIdeas(kind, format, count) {
  if (kind === 'testimonials') {
    const list = fresh(TESTIMONIALS)
    if (format === 'post') {
      const picks = list.slice(0, count)
      remember(picks.map((t) => t.id))
      return picks.map(testimonialIdea)
    }
    return Array.from({ length: count }, (_, n) => {
      const picks = [0, 1, 2].map((k) => list[(n * 3 + k) % list.length])
      return {
        ...testimonialIdea(picks[0]),
        id: `tc-${n}-${picks.map((t) => t.id).join('-')}`,
        headline: 'In their words',
        sub: 'Real reviews from Ethereal clients',
        slides: picks.map((t) => ({ title: t.pull, body: `${t.name}${t.treatment ? ` · ${t.treatment}` : ''}`, testimonial: t })),
        fullCaption: [
          'Real words from real clients.',
          '',
          ...picks.map((t) => `“${t.pull}” – ${t.name}`),
          '',
          CTA_LINE,
          '',
          tags('#ClientReviews', picks[0].treatment),
        ].join('\n'),
      }
    })
  }

  const list = fresh(RESULTS)
  if (format === 'post') {
    const picks = list.slice(0, count)
    remember(picks.map((r) => r.id))
    return picks.map(resultIdea)
  }
  // carousels: group by treatment so each one tells one story
  const groups = {}
  for (const r of list) (groups[r.treatment] ||= []).push(r)
  const sets = shuffle(Object.values(groups).filter((g) => g.length >= 2))
  return Array.from({ length: count }, (_, n) => {
    const g = sets[n % sets.length]
    const picks = g.slice(0, 3)
    remember(picks.map((r) => r.id))
    return {
      ...resultIdea(picks[0]),
      id: `bc-${n}-${picks.map((r) => r.id).join('-')}`,
      headline: `Real ${picks[0].treatment} results`,
      sub: 'Real Ethereal clients',
      slides: picks.map((r) => ({ title: r.treatment, body: r.note, result: r })),
      fullCaption: [
        `Real ${picks[0].treatment} results from our clinic. Swipe to see each one.`,
        '',
        ...picks.map((r) => `${r.note}.`),
        '',
        'Every photo is a real Ethereal client.',
        '',
        DISCLAIMER,
        '',
        CTA_LINE,
        '',
        tags('#BeforeAndAfter', picks[0].treatment),
      ].join('\n'),
    }
  })
}
