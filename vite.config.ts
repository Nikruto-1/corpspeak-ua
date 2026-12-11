import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';
export default defineConfig({ plugins: [react(), tailwindcss()], build:{rollupOptions:{input:{uk:resolve('index.html'),en:resolve('en/index.html')}}} });
