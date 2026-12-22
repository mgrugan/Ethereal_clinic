// Writes docs/CONTENT_IDEAS.md from src/content/ideas.js so the team can read
// the library without opening code.  Run: npm run ideas:md
import { writeFileSync } from 'node:fs'
import { IDEAS, PILLARS, DISCLAIMER, captionTags } from '../src/content/ideas.js'

const lines = [
  '# Ethereal Rejuvenation Clinic: content ideas',
  '',
  'Internal list. Generated from `src/content/ideas.js` (edit there, then run `npm run ideas:md`).',
  '',
  `Treatment captions end with: "${DISCLAIMER}"`,
  '',
  '| # | Service | Type | Customer want | Hook |',
  '|---|---|---|---|---|',
  ...IDEAS.map((i, n) => `| ${n + 1} | ${i.service} | ${PILLARS[i.pillar]} | ${i.want} | ${i.hook} |`),
  '',
]
for (const i of IDEAS) {
  lines.push(`## ${i.headline}`, '', `- **Service:** ${i.service}`, `- **Want:** ${i.want}`, `- **Hook:** ${i.hook}`,
    `- **Reel text beats:** ${i.beats.join(' → ')}`, '', '**Carousel**', '',
    ...i.slides.map((s, n) => `${n + 1}. **${s.title}:** ${s.body}`), '', `**Caption:** ${i.caption}`, '', `**Hashtags:** ${captionTags(i).join(' ')}`, '')
}
writeFileSync(new URL('../docs/CONTENT_IDEAS.md', import.meta.url), lines.join('\n'))
console.log(`Wrote ${IDEAS.length} ideas to docs/CONTENT_IDEAS.md`)
