export const NAME_SYMBOL_OPTIONS = Object.freeze([
  { label: '♭', value: '♭', title: 'Flat' },
  { label: '♯', value: '♯', title: 'Sharp' },
  { label: '♮', value: '♮', title: 'Natural' },
  { label: 'ᵇ', value: 'ᵇ', title: 'Superscript b' },
  { label: 'ᶠ', value: 'ᶠ', title: 'Superscript f' },
  { label: '¹', value: '¹', title: 'Superscript 1' },
  { label: '²', value: '²', title: 'Superscript 2' },
  { label: '³', value: '³', title: 'Superscript 3' },
])

export const insertTextAtInputSelection = (
  inputElement,
  currentValue,
  insertText,
  applyValue
) => {
  const baseValue = typeof currentValue === 'string' ? currentValue : ''
  const start = typeof inputElement?.selectionStart === 'number'
    ? inputElement.selectionStart
    : baseValue.length
  const end = typeof inputElement?.selectionEnd === 'number'
    ? inputElement.selectionEnd
    : start
  const nextValue = `${baseValue.slice(0, start)}${insertText}${baseValue.slice(end)}`

  applyValue(nextValue)

  const nextCaretPosition = start + insertText.length
  const restoreSelection = () => {
    if (!inputElement || typeof inputElement.focus !== 'function') return
    inputElement.focus()
    if (typeof inputElement.setSelectionRange === 'function') {
      inputElement.setSelectionRange(nextCaretPosition, nextCaretPosition)
    }
  }

  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    window.requestAnimationFrame(restoreSelection)
  } else {
    setTimeout(restoreSelection, 0)
  }

  return nextValue
}
