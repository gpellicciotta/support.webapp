import { defineConfig } from 'vitest/config';

// A machine-wide VITEST_MAX_WORKERS would override fileParallelism: false below.
delete process.env.VITEST_MAX_WORKERS;

export default defineConfig({
    test: {
        include: ['tests/integration/**/*.test.js'],
        // Each test packs the repository, and prepack and postpack share one manifest.json.
        fileParallelism: false,
        testTimeout: 120_000
    }
});
