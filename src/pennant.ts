export const outline = 'M0 0 L509 329 H252 L512 624 H0Z'
export const field = 'M17 32 L452 312 H214 L474 607 H17Z'
function rays(x: number, y: number, r: number, n: number, half = false) {
  const count = half ? n * 2 + 1 : n * 2
  return (
    Array.from({ length: count }, (_, j) => {
      const a = half ? Math.PI + (Math.PI * j) / (2 * n) : (Math.PI * j) / n
      const d = (half ? j % 2 : !(j % 2)) ? r : 0.693 * r
      return (j ? 'L' : 'M') + (x + d * Math.cos(a)).toFixed(2) + ' ' + (y + d * Math.sin(a)).toFixed(2)
    }).join('') + 'Z'
  )
}
export const moon = 'M47 194 Q137 288 227 194 A91 91 0 0 1 47 194Z ' + rays(137, 244, 49, 8, true)
export const sun = rays(137, 464, 91, 12)
export const pennant =
  '<svg viewBox="0 0 512 624" width="21" height="24" aria-hidden="true"><path fill="#003893" d="' +
  outline +
  '"/><path fill="#dc143c" d="' +
  field +
  '"/><path fill="white" d="' +
  moon +
  ' ' +
  sun +
  '"/></svg>'
