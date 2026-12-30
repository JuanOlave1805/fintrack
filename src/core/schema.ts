import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

/**
 * E0 — tabla de prueba que además sirve de verdad: pares clave/valor
 * para ajustes de la app (tema, onboarding, ocultar saldos…).
 *
 * Reglas del plan (§5): eliminación lógica no aplica aquí (es una tabla
 * de configuración, no de datos financieros).
 */
export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});

export type Setting = typeof settings.$inferSelect;
export type NewSetting = typeof settings.$inferInsert;
