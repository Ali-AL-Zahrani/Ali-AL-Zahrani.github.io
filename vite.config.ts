import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// User site (Ali-AL-Zahrani.github.io), so the base path is the root.
export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss()],
})
