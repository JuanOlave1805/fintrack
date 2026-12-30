import { drizzle } from 'drizzle-orm/expo-sqlite';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import { type SQLiteDatabase, useSQLiteContext } from 'expo-sqlite';
import { useMemo } from 'react';

import migrations from './drizzle/migrations';
import * as schema from './schema';

export const DATABASE_NAME = 'fintrack.db';

/**
 * Inicialización de la base de datos.
 * Se ejecuta en el `onInit` de <SQLiteProvider>, que termina antes de
 * renderizar la app: si falla, nada de la UI se monta con datos a medias.
 */
export async function initializeDatabase(sqlite: SQLiteDatabase): Promise<void> {
  // Los PRAGMA van fuera de la transacción de migración (skill de expo-sqlite).
  await sqlite.execAsync('PRAGMA journal_mode = WAL;');
  await sqlite.execAsync('PRAGMA foreign_keys = ON;');

  const db = drizzle(sqlite, { schema });
  await migrate(db, migrations);
}

/**
 * Hook con la instancia de Drizzle lista para usar en cualquier pantalla.
 */
export function useDb() {
  const sqlite = useSQLiteContext();
  return useMemo(() => drizzle(sqlite, { schema }), [sqlite]);
}
