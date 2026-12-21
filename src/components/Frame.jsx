// Shows a full-size (e.g. 1080px wide) design scaled down to fit a card.
// The inner node keeps its real pixel size, which is what gets exported.
import { forwardRef } from 'react'

const Frame = forwardRef(function Frame({ w, h, display = 320, children, className = '' }, ref) {
  const scale = display / w
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ width: display, height: h * scale }}>
      <div ref={ref} className="absolute left-0 top-0 origin-top-left" style={{ width: w, height: h, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  )
})

export default Frame
