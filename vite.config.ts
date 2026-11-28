/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// For a user site (<username>.github.io) the base is '/'.
// For a project repo, build with BASE_PATH=/<repo>/ (the deploy workflow does this automatically).
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
  test: { environment: 'node' },
});
