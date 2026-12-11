const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ' // no 0/O/1/I confusion

function checksum(body: string): string {
  let sum = 0
  for (let i = 0; i < body.length; i++) sum = (sum * 31 + body.charCodeAt(i)) % 1021
  return ALPHABET[sum % ALPHABET.length]
}

/** e.g. KIOT-FV-2026-7K3MQX-R */
export function makeCertificateId(year: number, rand: () => number = secureRandom): string {
  let body = ''
  for (let i = 0; i < 6; i++) body += ALPHABET[Math.floor(rand() * ALPHABET.length)]
  const core = `KIOT-FV-${year}-${body}`
  return `${core}-${checksum(core)}`
}

export function isWellFormedCertificateId(id: string): boolean {
  const m = /^(KIOT-FV-\d{4}-[2-9A-HJ-NP-Z]{6})-([2-9A-HJ-NP-Z])$/.exec(id)
  return !!m && checksum(m[1]) === m[2]
}

function secureRandom(): number {
  const a = new Uint32Array(1)
  crypto.getRandomValues(a)
  return a[0] / 2 ** 32
}
