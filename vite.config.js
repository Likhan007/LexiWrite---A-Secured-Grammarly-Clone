import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
    plugins: [react()],
    build: {
        outDir: 'dist',
        rollupOptions: {
            input: {
                background: resolve(__dirname, 'src/background/background.js'),
                content: resolve(__dirname, 'src/content/content.jsx'),
                popup: resolve(__dirname, 'public/popup.html'),
            },
            output: {
                entryFileNames: '[name].js',
                chunkFileNames: '[name].js',
                assetFileNames: '[name].[ext]',
                // Inline all dependencies for extension
                inlineDynamicImports: false,
                manualChunks: undefined,
            },
        },
        // Don't minify for easier debugging
        minify: false,
    },
});
