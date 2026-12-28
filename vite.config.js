import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Until the email key is set in Vercel, the contact form opens the visitor's email app instead.
  define: { __SEND_FORM__: JSON.stringify(!!process.env.RESEND_API_KEY) },
  build: {
    rollupOptions: {
      // The portfolio itself plus the static PocketDesk product page (/pocketdesk).
      input: { main: 'index.html', pocketdesk: 'pocketdesk/index.html' },
    },
  },
})
