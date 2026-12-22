// The Epionce products the clinic sells (etherealrejuvenation.com/shop).
// Photos in public/products are the shop's own product photos with the
// background and award badges removed. When an idea features a product, its
// photo is sent to the image model as a reference so the real bottle, tube or
// jar appears in the picture.
export const PRODUCTS = {
  'daily-shield-tinted-spf-50-sunscreen': { name: 'Daily Shield Tinted SPF 50', price: 42, looks: 'a dark taupe-gray pump bottle with a frosted clear cap and white Epionce script' },
  'enriched-firming-mask': { name: 'Enriched Firming Mask', price: 42, looks: 'a white squeeze tube with a white cap and black Epionce script' },
  'gentle-foaming-cleanser': { name: 'Gentle Foaming Cleanser', price: 36, looks: 'a cream-colored pump bottle with a black pump and brushed silver collar' },
  'intensive-nourishing-cream': { name: 'Intensive Nourishing Cream', price: 120, looks: 'a wide frosted glass jar with a brushed taupe metallic lid' },
  'luminous-eye-serum': { name: 'Luminous Eye Serum', price: 67, looks: 'a slim dark taupe tube with a fine applicator tip' },
  'lytic-gel-cleanser': { name: 'Lytic Gel Cleanser', price: 40, looks: 'a clear bottle of golden gel with a black pump and silver collar' },
  'lytic-plus-tx': { name: 'Lytic Plus Tx', price: 56, looks: 'a taupe squeeze tube with a taupe cap, standing on its cap' },
  'lytic-sport-tx': { name: 'Lytic Sport Tx', price: 58, looks: 'a taupe squeeze tube with a taupe cap, standing on its cap' },
  'lytic-tx': { name: 'Lytic Tx', price: 56, looks: 'a taupe squeeze tube with a taupe cap, standing on its cap' },
  'purifying-wash': { name: 'Purifying Wash', price: 46, looks: 'a white squeeze tube with a white cap and black Epionce script' },
  'renewal-facial-cream': { name: 'Renewal Facial Cream', price: 102, looks: 'a wide clear glass jar with a brushed taupe metallic lid' },
  'renewal-facial-lotion': { name: 'Renewal Facial Lotion', price: 102, looks: 'a slim frosted white pump bottle with a clear cap' },
}

export const productImage = (slug) => `products/${slug}.png`

// The words added to a prompt when the real product photo goes along with it.
export function productPrompt(slug) {
  const p = PRODUCTS[slug]
  if (!p) return ''
  return `the exact Epionce ${p.name} from the reference image (${p.looks}), unchanged, same shape, colors and label, the Epionce logo clearly readable, product clean and upright, correct real-world size`
}
