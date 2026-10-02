const pesoFmt = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** "₱6,500.00" */
export function formatPeso(amount: number): string {
  return pesoFmt.format(amount)
}

/** Parses a user-typed amount like "6,500" or "6500.50". Returns NaN when invalid. */
export function parseAmount(input: string): number {
  const cleaned = input.replace(/[₱,\s]/g, '')
  if (cleaned === '' || !/^\d*\.?\d{0,2}$/.test(cleaned)) return NaN
  return Number(cleaned)
}

const ONES = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
]
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']

function belowThousand(n: number): string {
  const parts: string[] = []
  const hundreds = Math.floor(n / 100)
  const rest = n % 100
  if (hundreds) parts.push(`${ONES[hundreds]} hundred`)
  if (rest) {
    if (rest < 20) parts.push(ONES[rest])
    else parts.push(TENS[Math.floor(rest / 10)] + (rest % 10 ? `-${ONES[rest % 10]}` : ''))
  }
  return parts.join(' ')
}

function integerToWords(n: number): string {
  if (n === 0) return 'zero'
  const groups: [number, string][] = [
    [1_000_000_000, 'billion'],
    [1_000_000, 'million'],
    [1_000, 'thousand'],
  ]
  const parts: string[] = []
  let rest = n
  for (const [size, name] of groups) {
    if (rest >= size) {
      parts.push(`${belowThousand(Math.floor(rest / size))} ${name}`)
      rest %= size
    }
  }
  if (rest) parts.push(belowThousand(rest))
  return parts.join(' ')
}

/** "Six thousand five hundred pesos only", as written on a paper receipt. */
export function pesosInWords(amount: number): string {
  const pesos = Math.floor(amount)
  const centavos = Math.round((amount - pesos) * 100)
  const words = integerToWords(pesos)
  const sentence = words.charAt(0).toUpperCase() + words.slice(1)
  const unit = pesos === 1 ? 'peso' : 'pesos'
  return centavos > 0
    ? `${sentence} ${unit} and ${String(centavos).padStart(2, '0')}/100`
    : `${sentence} ${unit} only`
}
