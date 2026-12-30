/**
 * Tipos del archivo generado por drizzle-kit (`migrations.js`).
 * El archivo real es JavaScript porque empaqueta los `.sql` como strings;
 * este `.d.ts` le da tipos estrictos a TypeScript.
 */
declare const migrations: {
  journal: {
    entries: {
      idx: number;
      when: number;
      tag: string;
      breakpoints: boolean;
    }[];
  };
  migrations: Record<string, string>;
};

export default migrations;
