import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/core/schema.ts',
  out: './src/core/drizzle',
  dialect: 'sqlite',
  driver: 'expo',
});
