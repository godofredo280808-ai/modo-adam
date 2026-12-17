import tema from './datos/tema.json'

export const T = {
  fondo: tema.fondo,
  tarjeta: tema.tarjeta,
  tarjeta2: tema.tarjeta2,
  texto: tema.texto,
  flojo: tema.texto_flojo,
  violeta: tema.violeta,
  violetaClaro: tema.violeta_claro,
  trabaja: tema.musculo_trabaja,
  ayuda: tema.musculo_ayuda,
  gris: '#8A89A6',
}

export const COLOR_RANGO = tema.colores_rango
export const CARAS = ['0-sub3', '1-sub5', '2-ltn', '3-mtn', '4-htn', '5-chadlite', '6-chad', '7-trueadam'].map(
  (n) => `./dibujos/caras/${n}.svg`,
)
