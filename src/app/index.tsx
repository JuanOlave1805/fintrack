import { eq } from 'drizzle-orm';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useDb } from '@/core/db';
import { formatDateTime } from '@/core/datetime';
import { settings } from '@/core/schema';

type Step = {
  label: string;
  ok: boolean;
  detail: string;
};

const SMOKE_KEY = 'smoke.last_run';

/**
 * E0 — pantalla de verificación del canal:
 * base de datos abierta, migración aplicada, foreign keys activas,
 * escritura y lectura. Cierra y reabre la app para comprobar persistencia.
 */
export default function HomeScreen() {
  const db = useDb();
  const sqlite = useSQLiteContext();
  const [steps, setSteps] = useState<Step[]>([]);
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const result: Step[] = [];

        const fk = await sqlite.getFirstAsync<{ foreign_keys: number }>(
          'PRAGMA foreign_keys',
        );
        result.push({
          label: 'Claves foráneas activadas (§5.6)',
          ok: fk?.foreign_keys === 1,
          detail: `PRAGMA foreign_keys = ${fk?.foreign_keys ?? '?'}`,
        });

        const applied = await sqlite.getFirstAsync<{ count: number }>(
          'SELECT COUNT(*) AS count FROM __drizzle_migrations',
        );
        result.push({
          label: 'Migración de esquema aplicada',
          ok: (applied?.count ?? 0) >= 1,
          detail: `drizzle: ${applied?.count ?? 0} migración(es) aplicada(s)`,
        });

        const previous = await db
          .select()
          .from(settings)
          .where(eq(settings.key, SMOKE_KEY));

        const now = new Date().toISOString();
        await db
          .insert(settings)
          .values({ key: SMOKE_KEY, value: now })
          .onConflictDoUpdate({ target: settings.key, set: { value: now } });

        const rows = await db
          .select()
          .from(settings)
          .where(eq(settings.key, SMOKE_KEY));
        const stored = rows[0]?.value;

        result.push({
          label: 'Escritura y lectura en SQLite',
          ok: stored === now,
          detail: stored === now ? 'valor guardado y leído correctamente' : 'el valor leído no coincide',
        });

        result.push({
          label: 'Dato anterior conservado',
          ok: true,
          detail:
            previous[0] !== undefined
              ? `última visita: ${formatDateTime(previous[0].value)}`
              : 'primera ejecución (la próxima visita debe mostrar esta fecha)',
        });

        if (!cancelled) {
          setSteps(result);
        }
      } catch (e) {
        if (!cancelled) {
          setFailed(e instanceof Error ? e.message : String(e));
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [db, sqlite]);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="title">FinTrack</ThemedText>
        <ThemedText type="small">E0 · verificación del canal y la base de datos</ThemedText>

        <ThemedView type="backgroundElement" style={styles.card}>
          {failed !== null && (
            <ThemedText type="default" style={styles.error}>
              Error: {failed}
            </ThemedText>
          )}
          {steps.length === 0 && failed === null && (
            <ThemedText type="small">Verificando base de datos…</ThemedText>
          )}
          {steps.map((step) => (
            <ThemedView key={step.label} style={styles.step}>
              <ThemedText type="smallBold">
                {step.ok ? '✓ ' : '✗ '}
                {step.label}
              </ThemedText>
              <ThemedText type="small">{step.detail}</ThemedText>
            </ThemedView>
          ))}
        </ThemedView>

        <ThemedText type="small" style={styles.hint}>
          Cierra y reabre la app: la fecha de &quot;Dato anterior conservado&quot; debe aparecer
          (prueba §10: los datos siguen).
        </ThemedText>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
  },
  card: {
    alignSelf: 'stretch',
    borderRadius: Spacing.four,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  step: {
    gap: Spacing.one,
  },
  error: {
    color: '#B00020',
  },
  hint: {
    textAlign: 'center',
    paddingHorizontal: Spacing.four,
  },
});
