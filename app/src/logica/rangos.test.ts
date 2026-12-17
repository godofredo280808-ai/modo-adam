import { describe, it, expect } from 'vitest';
import { rangoSerie } from './rangos';
import casos from '../../../datos/rangos-pruebas.json';

describe('rangoSerie: 990 casos', () => {
  it.each(casos as any[])('$id $kg kg × $repes (peso $pesoCorporal)', (c) => {
    const r = rangoSerie(c.id, c.kg, c.repes, c.pesoCorporal);
    if (c.rango === null || c.rango === undefined) expect(r).toBeNull();
    else expect(r).toEqual({ rango: c.rango, nivel: c.nivel });
  });
});
