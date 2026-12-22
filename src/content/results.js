// Real before and after photos from the clinic's website (the result slides
// on the Botox, dermal filler, microneedling and SculpSure pages, read
// December 2026). Each pair was cropped out of the clinic's slide so the app
// can lay it out in the brand design. `note` is the clinic's own caption.
// Files: public/results/<id>-before.jpg and <id>-after.jpg.
// Original slides: etherealrejuvenation.com/wp-content/uploads/...
// ratio: width / height of each photo in the pair
const R = (id, treatment, service, note, source, ratio) => ({ id, treatment, service, note, source, ratio })
const BOTOX = 'https://etherealrejuvenation.com/botox-jeuveau/'
const MN = 'https://etherealrejuvenation.com/micro-needling/'
const SS = 'https://etherealrejuvenation.com/sculpsure-laser-fat-reduction/'
export const RESULTS = [
  R('r00', 'Botox', 'Botox & Jeuveau', 'Botox for forehead lines and elevens', BOTOX, 2.27),
  R('r01', 'Botox', 'Botox & Jeuveau', 'Botox treatment for forehead lines, elevens and crow’s feet', BOTOX, 2.3),
  R('r02', 'Botox', 'Botox & Jeuveau', 'Botox treatment for forehead lines, elevens and crow’s feet', BOTOX, 2.04),
  R('r03', 'Botox', 'Botox & Jeuveau', 'Botox treatment for the upper face and laser treatment for nose vessels', BOTOX, 2.28),
  R('r04', 'Botox + Juvéderm', 'Juvederm fillers', 'Full face rejuvenation and lift with Botox and Juvéderm dermal fillers', BOTOX, 0.5),
  R('r05', 'Botox + Juvéderm', 'Juvederm fillers', 'Full face rejuvenation and lift with Botox and Juvéderm dermal fillers', BOTOX, 0.5),
  R('r08', 'Lip filler', 'Juvederm fillers', 'Lip filler', 'https://etherealrejuvenation.com/dermal-fillers/', 1.2),
  R('r09', 'Microneedling', 'Microneedling & lasers', 'After 3 microneedling sessions', MN, 1.43),
  R('r11', 'Microneedling', 'Microneedling & lasers', 'Results after 3 microneedling treatments for correction of acne scarring', MN, 1.68),
  R('r12', 'Microneedling', 'Microneedling & lasers', 'Results after 3 microneedling treatments for correction of acne scarring', MN, 1.62),
  R('r13', 'Microneedling', 'Microneedling & lasers', 'Results after 3 microneedling treatments for correction of acne scarring', MN, 1.16),
  R('r14', 'Microneedling', 'Microneedling & lasers', 'Results after 3 full face microneedling treatments for acne scarring', MN, 0.96),
  R('r16', 'SculpSure', 'SculpSure & TempSure', 'Results after 2 SculpSure laser treatments for fat reduction', SS, 1.88),
  R('r17', 'SculpSure', 'SculpSure & TempSure', 'Results after 2 SculpSure laser treatments for fat reduction', SS, 2.4),
  R('r18', 'SculpSure', 'SculpSure & TempSure', 'Results after 2 SculpSure laser treatments for fat reduction', SS, 1.8),
  R('r19', 'SculpSure', 'SculpSure & TempSure', 'Results after 3 SculpSure laser treatments for fat reduction', SS, 1.73),
  R('r20', 'SculpSure', 'SculpSure & TempSure', 'Body tightening: results after 3 SculpSure laser treatments', SS, 1.74),
  R('r21', 'SculpSure', 'SculpSure & TempSure', 'Body tightening: results after 2 SculpSure laser treatments', SS, 1.48),
  R('r22', 'SculpSure', 'SculpSure & TempSure', 'Results after 2 SculpSure laser treatments for fat reduction', SS, 1.9),
  R('r23', 'TempSure', 'SculpSure & TempSure', 'TempSure radiofrequency skin tightening, results after 5 treatments', SS, 2.17),
  R('r24', 'SculpSure', 'SculpSure & TempSure', 'Results after 3 SculpSure laser treatments for fat reduction', SS, 1.82),
  R('r26', 'Double chin', 'SculpSure & TempSure', 'Double chin reduction after 1 treatment', SS, 1.49),
  R('r27', 'Double chin', 'SculpSure & TempSure', 'Double chin reduction with SculpSure laser after 2 treatments', SS, 1.48),
  R('r28', 'Double chin', 'SculpSure & TempSure', 'Double chin reduction with SculpSure laser after 2 treatments', SS, 1.91),
  R('r29', 'Double chin', 'SculpSure & TempSure', 'Double chin reduction with SculpSure laser after 2 treatments', SS, 1.26),
  R('r31', 'Jawline', 'SculpSure & TempSure', 'Jawline contouring results 12 weeks after the 2nd SculpSure treatment', SS, 2.05),
  R('r32', 'Jawline', 'SculpSure & TempSure', 'Jawline contouring results 12 weeks after the 2nd SculpSure treatment', SS, 1.64),
  R('r35', 'SculpSure', 'SculpSure & TempSure', 'SculpSure fat reduction', SS, 1.86),
]

export const resultImage = (id, side) => `results/${id}-${side}.jpg`
