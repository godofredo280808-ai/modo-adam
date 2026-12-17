import fs from 'node:fs'
import { BASICOS } from './alimentos-es.mjs'
const l = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
const por = new Map(l.map((x) => [x.d, x]))
for (const [n, d] of BASICOS) if (!por.has(d)) {
  const w = d.toLowerCase().split(/[ ,()]+/).filter((x) => x.length > 3).slice(0, 3)
  const c = l.filter((x) => w.every((p) => x.d.toLowerCase().includes(p))).slice(0, 4).map((x) => x.d)
  console.log('FALTA', n, '|', d, '\n   ->', c.join(' || '))
}
