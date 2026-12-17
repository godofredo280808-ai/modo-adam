// Uso: node generar-base.mjs <usda-compacto.json>
// Crea src/datos/alimentos.json con los básicos (USDA, dominio público) y los platos (calculados con receta tipo).
import fs from 'node:fs'
import { BASICOS, PLATOS } from './alimentos-es.mjs'
const l = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
const por = new Map(l.map((x) => [x.d, x]))
const r1 = (v) => Math.round(v * 10) / 10
const slug = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const basicos = BASICOS.map(([nombre, d, [rn, g]]) => {
  const u = por.get(d)
  if (!u) throw new Error(`No está en USDA: ${d}`)
  return { id: `usda:${u.id}`, nombre, kcal: Math.round(u.kcal), prot: r1(u.prot), carb: r1(u.carb), grasa: r1(u.grasa), raciones: [{ nombre: rn, g }], tipo: 'ingrediente' }
})
const porNombre = new Map(basicos.map((b) => [b.nombre, b]))
const platos = PLATOS.map(([nombre, [rn, g], ings]) => {
  let peso = 0, k = 0, p = 0, c = 0, f = 0
  for (const [n, gr] of ings) {
    const b = porNombre.get(n)
    if (!b) throw new Error(`Ingrediente sin dato: ${n}`)
    peso += gr; k += b.kcal * gr / 100; p += b.prot * gr / 100; c += b.carb * gr / 100; f += b.grasa * gr / 100
  }
  return {
    id: `plato:${slug(nombre)}`, nombre, marca: 'Receta tipo, aproximado',
    kcal: Math.round(k / peso * 100), prot: r1(p / peso * 100), carb: r1(c / peso * 100), grasa: r1(f / peso * 100),
    raciones: [{ nombre: rn, g }], tipo: 'plato',
  }
})
const salida = new URL('../src/datos/alimentos.json', import.meta.url)
fs.writeFileSync(salida, JSON.stringify({
  fuente: 'USDA FoodData Central, SR Legacy (dominio público). Platos: calculados con una receta tipo a partir de esos ingredientes.',
  alimentos: [...basicos, ...platos],
}))
console.log(basicos.length, 'básicos,', platos.length, 'platos')
for (const p of platos.slice(0, 6)) console.log(' ', p.nombre, p.raciones[0].nombre, Math.round(p.kcal * p.raciones[0].g / 100), 'kcal')
