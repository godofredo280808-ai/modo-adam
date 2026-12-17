// Uso: node usda-compactar.mjs <json de USDA SR Legacy> <salida>
// Deja solo nombre, kcal, proteína, hidratos, grasa (por 100 g) y raciones.
import fs from 'node:fs'
const [, , entrada, salida] = process.argv
const d = JSON.parse(fs.readFileSync(entrada, 'utf8'))
const lista = (d.SRLegacyFoods ?? d).map((f) => {
  const n = (num) => f.foodNutrients.find((x) => x.nutrient?.number === num)?.amount ?? 0
  return {
    id: f.fdcId, d: f.description, cat: f.foodCategory?.description,
    kcal: n('208'), prot: n('203'), grasa: n('204'), carb: n('205'),
    por: (f.foodPortions ?? []).map((p) => [p.modifier || p.portionDescription || '', p.amount, p.gramWeight]),
  }
})
fs.writeFileSync(salida, JSON.stringify(lista))
console.log(lista.length, 'alimentos')
