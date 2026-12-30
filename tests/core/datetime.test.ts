import { formatDate, formatDateTime } from '../../src/core/datetime';

describe('formatDateTime', () => {
  it('formatea una fecha ISO en es-CO con fecha y hora local', () => {
    const result = formatDateTime('2026-12-30T19:35:54.722Z');
    // Convención colombiana: 30/12/2026, 2:35 p. m. (UTC-5 → hora local)
    expect(result).toMatch(/^\d{2}\/\d{2}\/\d{4}/);
    expect(result).toMatch(/\d{1,2}:\d{2}/);
    expect(result).not.toContain('T');
    expect(result).not.toContain('Z');
  });

  it('devuelve el valor original si no es una fecha válida', () => {
    expect(formatDateTime('no-es-fecha')).toBe('no-es-fecha');
  });
});

describe('formatDate', () => {
  it('formatea solo la fecha, sin hora', () => {
    const result = formatDate('2026-12-30T19:35:54.722Z');
    expect(result).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
  });
});
