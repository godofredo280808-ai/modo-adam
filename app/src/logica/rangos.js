// Cálculo de rangos. Base: strengthlevel.com (hombres, 1RM a 80 kg, niveles 5/20/50/80/95 %).
// est: peso corporal, repes y algunos cortes son estimación propia.
export const RANGOS = ["Sub 3", "Sub 5", "LTN", "MTN", "HTN", "Chadlite", "Chad", "True Adam"];
export const KILOS = {"banca": {"cortes": [49, 70, 96, 127, 160], "salto": 2.5, "porMano": false}, "remoab": {"cortes": [41, 60, 84, 112, 142], "salto": 2.5, "porMano": false}, "hombrosent": {"cortes": [15, 23, 32, 43, 55], "salto": 1, "porMano": true}, "jalon": {"cortes": [42, 60, 82, 107, 134], "salto": 2.5, "porMano": false}, "laterales": {"cortes": [4, 9, 16, 24, 34], "salto": 1, "porMano": true}, "curl": {"cortes": [7, 13, 21, 31, 42], "salto": 1, "porMano": true}, "triceps": {"cortes": [17, 34, 57, 86, 119], "salto": 2.5, "porMano": false}, "sentadilla": {"cortes": [66, 95, 131, 173, 219], "salto": 2.5, "porMano": false}, "rumano": {"cortes": [55, 84, 120, 164, 211], "salto": 2.5, "porMano": false}, "goblet": {"cortes": [13, 26, 42, 63, 87], "salto": 1, "porMano": false}, "talones": {"cortes": [39, 72, 119, 177, 243], "salto": 2.5, "porMano": false}, "cruncpolea": {"cortes": [23, 41, 65, 95, 128], "salto": 2.5, "porMano": false}, "inclinado": {"cortes": [19, 27, 38, 50, 64], "salto": 1, "porMano": true}, "aperturas": {"cortes": [5, 18, 39, 68, 103], "salto": 2.5, "porMano": false}, "latpolea": {"cortes": [1, 7, 18, 36, 58], "salto": 1, "porMano": false}, "trisobre": {"cortes": [12, 24, 41, 62, 86], "salto": 2.5, "porMano": false}, "tricuerda": {"cortes": [15, 27, 44, 65, 89], "salto": 2.5, "porMano": false}, "unamano": {"cortes": [17, 27, 42, 59, 78], "salto": 1, "porMano": false}, "remopolea": {"cortes": [41, 60, 84, 112, 142], "salto": 2.5, "porMano": false}, "curlez": {"cortes": [22, 33, 45, 60, 76], "salto": 2.5, "porMano": false}, "martillo": {"cortes": [9, 15, 23, 32, 43], "salto": 1, "porMano": true}, "predicador": {"cortes": [8, 13, 20, 29, 38], "salto": 1, "porMano": false}, "bulgara": {"cortes": [10, 18, 30, 44, 60], "salto": 1, "porMano": true}, "muerto": {"cortes": [80, 113, 154, 202, 254], "salto": 2.5, "porMano": false}, "militar": {"cortes": [29, 44, 62, 84, 107], "salto": 2.5, "porMano": false}};
export const LASTRE = {"dominadas": {"repes": [1, 3, 6, 9, 12], "chad": 0.25, "trueAdam": 0.5, "repesLastre": 6}, "fondosab": {"repes": [1, 5, 10, 15, 20], "chad": 0.35, "trueAdam": 0.7, "repesLastre": 8}};
export const REPES = {"piernascolg": [1, 4, 8, 12, 16, 20, 25], "flexiones": [1, 8, 16, 26, 38, 50, 65]};
const EXPO = [1.33, 1.14, 1, 0.88, 0.8], FIX = [1.1428571428571428, 1.0714285714285714, 1.0208333333333333, 0.9763779527559056, 0.94375];
export function cortes(id, pesoCorporal) {
  const [b, n, i, a, e] = KILOS[id].cortes.map((v, j) => v * FIX[j] * (pesoCorporal / 80) ** EXPO[j]);
  return [b, n, (n + i) / 2, i, (i + a) / 2, a, e];
}
function nivel(v, L) {
  const r = L.filter(x => v >= x - 1e-9).length, lo = r ? L[r - 1] : 0, hi = r < 7 ? L[r] : L[6] * 1.15;
  return { rango: r, nivel: Math.max(0, Math.min(2, Math.floor((v - lo) / (hi - lo) * 3 + 1e-9))) };
}
/** rango 0-7 y nivel 0-2 de una serie; null si el ejercicio no da rango */
export function rangoSerie(id, kg, repes, pesoCorporal) {
  if (!(repes > 0)) return null;
  if (KILOS[id]) return nivel(kg * (1 + Math.min(repes, 15) / 30), cortes(id, pesoCorporal));
  if (LASTRE[id]) {
    const p = LASTRE[id], q = 1 + p.repesLastre / 30;
    const L = [...p.repes.map(x => 1 + x / 30), (1 + p.chad) * q, (1 + p.trueAdam) * q];
    const r = nivel((pesoCorporal + kg) / pesoCorporal * (1 + Math.min(repes, 30) / 30), L);
    return kg <= 0 && r.rango > 5 ? { rango: 5, nivel: 2 } : r;
  }
  return REPES[id] ? nivel(repes, REPES[id]) : null;
}
