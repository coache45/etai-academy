import { defineConfig } from 'vitest/config'
import path from 'node:path'

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      // The Deno webhook's import, so its handler can be tested here.
      'npm:@supabase/supabase-js@2': '@supabase/supabase-js',
    },
  },
  test: { environment: 'node', include: ['src/**/*.test.{ts,tsx}'] },
})
