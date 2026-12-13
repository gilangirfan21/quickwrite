// Checklist lines are stored inside the note content as plain text, markdown style:
//   - [ ] not done
//   - [x] done
const CHECK_RE = /^(\s*)[-*] \[( |x|X)\] ?(.*)$/

export const CHECKLIST_PREFIX = '- [ ] '

// Splits content into lines: { type: 'check', checked, text } or { type: 'text', text }.
export function parseContent(content = '') {
  return content.split('\n').map((line) => {
    const m = line.match(CHECK_RE)
    if (!m) return { type: 'text', text: line }
    return { type: 'check', checked: m[2] !== ' ', text: m[3] }
  })
}

export function hasChecklist(content = '') {
  return content.split('\n').some((line) => CHECK_RE.test(line))
}

// Returns new content with the checkbox on line `index` flipped.
export function toggleChecklistLine(content, index) {
  const lines = content.split('\n')
  lines[index] = lines[index].replace(CHECK_RE, (_, indent, mark, text) => {
    const next = mark === ' ' ? 'x' : ' '
    return `${indent}- [${next}] ${text}`
  })
  return lines.join('\n')
}

export function checklistProgress(content = '') {
  const items = parseContent(content).filter((l) => l.type === 'check')
  return { done: items.filter((l) => l.checked).length, total: items.length }
}

export function isChecklistLine(line) {
  return CHECK_RE.test(line)
}
