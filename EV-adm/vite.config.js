import { defineConfig , loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from "path";


// export default defineConfig({
//   plugins: [react(),tailwindcss(),],
  
// }
// ),


export default defineConfig(({ mode }) => {
  // load env from repo root
  const env = loadEnv(mode, path.resolve(__dirname, ".."), "VITE_");

  return {
    plugins: [react(),tailwindcss()],
    define: {
      "import.meta.env": {
        ...env,           // includes VITE_* and non-VITE_* (be careful)
      },
    },
  };
});

