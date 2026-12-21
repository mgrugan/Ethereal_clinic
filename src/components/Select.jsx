// Dropdown with the browser's default arrow replaced by a thin chevron in
// the brand color, inset to match the text padding on the left.
import { field } from './ui.js'

export default function Select({ className = '', children, ...props }) {
  return (
    <div className={`relative ${className}`}>
      <select {...props} className={`${field} cursor-pointer appearance-none pr-11`}>
        {children}
      </select>
      <svg
        aria-hidden
        viewBox="0 0 12 8"
        className="pointer-events-none absolute right-4 top-1/2 h-2 w-3 -translate-y-1/2 text-gold"
      >
        <path d="M1 1.5 6 6.5 11 1.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}
