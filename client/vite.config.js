import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite = the development server + build tool for the React app.
export default defineConfig({
  plugins: [react()],           // JSX + fast refresh
  server: {
    port: 5173,
    strictPort: true,           // fail instead of silently using another port (the API allows CORS only from 5173)
    // PROXY: the browser calls http://localhost:5173/api/..., and Vite forwards it to the API.
    // So the React code can always use the relative URL "/api".
    proxy: {
      '/api': {
        target: 'http://localhost:5100', // the ASP.NET Core API (IIS Express / dotnet run)
        changeOrigin: true
      }
    }
  }
});
