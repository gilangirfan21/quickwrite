import { useEffect, useRef, useState } from 'react'

// Vertical drag-to-reorder list built on pointer events (mouse + touch, no library).
// Dragging starts only from the handle that renderItem receives, so scrolling and
// clicking inside the cards keep working.
//
// props:
//   items        array of objects with an `id`
//   renderItem   (item, { handleProps, dragging }) => node
//   onMove       (item, toIndex) => void   toIndex is in the list without the moved item
//   className    classes for the wrapper (use space-y-* for the gap)
export default function SortableList({ items, renderItem, onMove, className = '' }) {
  const [drag, setDrag] = useState(null) // { index, dy, target, shift }
  const itemRefs = useRef([])
  const session = useRef(null)

  useEffect(() => () => session.current?.cleanup(), [])

  function startDrag(event, index) {
    if (event.button !== undefined && event.button !== 0) return
    event.preventDefault()

    const rects = itemRefs.current.slice(0, items.length).map((el) => el.getBoundingClientRect())
    const gap = rects.length > 1 ? rects[1].top - rects[0].bottom : 12
    const shift = rects[index].height + gap
    const startY = event.clientY
    const startScroll = window.scrollY
    // Centers in page coordinates, so scrolling during the drag doesn't break the math.
    const centers = rects.map((r) => r.top + startScroll + r.height / 2)

    let current = { index, dy: 0, target: index, shift }
    setDrag(current)

    function onPointerMove(e) {
      // Nudge the page when dragging near the top/bottom edge.
      if (e.clientY < 80) window.scrollBy(0, -12)
      else if (e.clientY > window.innerHeight - 80) window.scrollBy(0, 12)

      const dy = e.clientY - startY + (window.scrollY - startScroll)
      const draggedCenter = centers[index] + dy
      let target = 0
      centers.forEach((c, i) => {
        if (i !== index && c < draggedCenter) target++
      })
      current = { ...current, dy, target }
      setDrag(current)
    }

    function onPointerUp() {
      cleanup()
      setDrag(null)
      if (current.target !== index) onMove(items[index], current.target)
    }

    function cleanup() {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
      document.body.style.userSelect = ''
      session.current = null
    }

    document.body.style.userSelect = 'none'
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    session.current = { cleanup }
  }

  function offsetFor(i) {
    if (!drag) return 0
    const { index, target, shift, dy } = drag
    if (i === index) return dy
    if (index < target && i > index && i <= target) return -shift
    if (index > target && i >= target && i < index) return shift
    return 0
  }

  return (
    <div className={className}>
      {items.map((item, i) => {
        const dragging = drag?.index === i
        return (
          <div
            key={item.id}
            ref={(el) => (itemRefs.current[i] = el)}
            style={{
              transform: drag ? `translateY(${offsetFor(i)}px)` : undefined,
              transition: drag && !dragging ? 'transform 180ms cubic-bezier(0.2, 0, 0, 1)' : undefined,
              position: 'relative',
              zIndex: dragging ? 10 : undefined,
            }}
          >
            {renderItem(item, {
              dragging,
              handleProps: {
                onPointerDown: (e) => startDrag(e, i),
                style: { touchAction: 'none', cursor: drag ? 'grabbing' : 'grab' },
                'aria-label': 'Drag to reorder',
                title: 'Drag to reorder',
              },
            })}
          </div>
        )
      })}
    </div>
  )
}
