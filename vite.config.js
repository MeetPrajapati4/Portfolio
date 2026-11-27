import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
    build: {
        // Heavy 3D modules are imported lazily; Vite splits them automatically.
        // No manualChunks here: grouping @react-three also pulls React into the
        // 3D chunk, which would then be preloaded on every page.
        chunkSizeWarningLimit: 1200,
    },
})
