import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const MAX_DEFAULT_VITEST_WORKERS = 4;

function resolveVitestMaxWorkers(value: string | undefined): number {
  const trimmed = value?.trim();
  if (trimmed) {
    const parsed = Number(trimmed);
    if (Number.isSafeInteger(parsed) && parsed > 0) {
      return parsed;
    }
  }

  return Math.max(1, Math.min(MAX_DEFAULT_VITEST_WORKERS, Math.floor(availableParallelism() / 2)));
}

export default defineConfig({
  test: {
    maxWorkers: resolveVitestMaxWorkers(process.env.VITEST_MAX_WORKERS),
  },
  resolve: {
    alias: [{ find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) }],
  },
});
