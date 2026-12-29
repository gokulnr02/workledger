export function generateSequentialId(prefix, sequence) {
  return `${prefix}-${String(sequence).padStart(6, '0')}`
}
