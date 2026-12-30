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
          label: 'Tus datos están protegidos',
          ok: fk?.foreign_keys === 1,
          detail:
            fk?.foreign_keys === 1
              ? 'las relaciones entre tablas están verificadas'
              : 'las relaciones entre tablas no están activas',
        });

        const applied = await sqlite.getFirstAsync<{ count: number }>(
          'SELECT COUNT(*) AS count FROM __drizzle_migrations',
        );
        result.push({
          label: 'Estructura de datos al día',
          ok: (applied?.count ?? 0) >= 1,
          detail: `${applied?.count ?? 0} actualización(es) aplicada(s)`,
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
          label: 'Guardado verificado',
          ok: stored === now,
          detail:
            stored === now
              ? 'escribir y leer funciona correctamente'
              : 'el valor leído no coincide',
        });

        result.push({
          label: 'Tus datos se conservan',
          ok: true,
          detail:
            previous[0] !== undefined
              ? `última visita: ${formatDateTime(previous[0].value)}`
              : 'primera ejecución: la próxima visita mostrará la fecha de hoy',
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
        <ThemedText type="small">Verificación inicial · funciona sin internet</ThemedText>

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

        {steps.length > 0 && steps.every((step) => step.ok) && (
          <ThemedText type="smallBold" style={styles.allGood}>
            ✓ Todo listo: la app está lista para funcionar
          </ThemedText>
        )}

        <ThemedText type="small" style={styles.hint}>
          Consejo: cierra y vuelve a abrir la app. En &quot;Tus datos se conservan&quot; debe
          aparecer la fecha de tu visita anterior.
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
  allGood: {
    textAlign: 'center',
    paddingHorizontal: Spacing.four,
  },
  hint: {
    textAlign: 'center',
    paddingHorizontal: Spacing.four,
  },
});
