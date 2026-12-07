import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      // The portfolio itself plus the static PocketDesk product page (/pocketdesk).
      input: { main: 'index.html', pocketdesk: 'pocketdesk/index.html' },
    },
  },
})
