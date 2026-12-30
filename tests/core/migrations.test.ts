import migrations from '../../src/core/drizzle/migrations';
import { settings } from '../../src/core/schema';

describe('E0 — base de datos', () => {
  it('la migración inicial crea la tabla settings', () => {
    const sql = migrations.migrations.m0000;
    expect(sql).toBeDefined();
    expect(sql).toContain('CREATE TABLE `settings`');
    expect(sql).toContain('`key` text PRIMARY KEY NOT NULL');
    expect(sql).toContain('`value` text NOT NULL');
  });

  it('el journal registra exactamente una migración', () => {
    expect(migrations.journal.entries).toHaveLength(1);
    expect(migrations.journal.entries[0]?.tag).toContain('0000');
  });

  it('el esquema de Drizzle expone la tabla settings con sus columnas', () => {
    expect(settings.key.name).toBe('key');
    expect(settings.value.name).toBe('value');
  });
});
