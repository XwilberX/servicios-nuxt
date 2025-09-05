import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  devtools: { enabled: true },
  
  // CSS global
  css: ["~/assets/css/input.css"],

  // Auto-importar componentes por estructura
  components: [
    {
      path: "~/components/shared",
      pathPrefix: false,
    },
    {
      path: "~/components/ui",
      pathPrefix: false,
    },
    {
      path: "~/components/forms",
      pathPrefix: false,
    },
    {
      path: "~/components",
      pathPrefix: false,
    },
  ],

  // Configuración de Vite
  vite: {
    plugins: [tailwindcss()],
    define: {
      // Variables de entorno del proyecto original
      'process.env.AUTH_URL': JSON.stringify(process.env.AUTH_URL),
      'process.env.PORTAL_URL': JSON.stringify(process.env.PORTAL_URL),
      'process.env.BOVEDA_FISCAL_URL': JSON.stringify(process.env.BOVEDA_FISCAL_URL),
      'process.env.JWE_SECRET_KEY': JSON.stringify(process.env.JWE_SECRET_KEY),
    },
  },

  compatibilityDate: "2025-02-28",
  
  // Módulos necesarios
  modules: [
    "@pinia/nuxt", 
    "@vueuse/nuxt"
  ],

  // Configuración runtime (variables de entorno)
  runtimeConfig: {
    // Variables del servidor (privadas)
    authUrl: process.env.AUTH_URL || "http://localhost:8001",
    portalUrl: process.env.PORTAL_URL || "http://10.20.170.170:8090/api/v1",
    bovedaFiscalUrl: process.env.BOVEDA_FISCAL_URL || "http://10.20.170.170:8091",
    jweSecretKey: process.env.JWE_SECRET_KEY || "",

    // Variables públicas (disponibles en el cliente)
    public: {
      authUrl: process.env.AUTH_URL || "http://localhost:8001",
      portalUrl: process.env.PORTAL_URL || "http://10.20.170.170:8090/api/v1",
      bovedaFiscalUrl: process.env.BOVEDA_FISCAL_URL || "http://10.20.170.170:8091",
      jweSecretKey: process.env.JWE_SECRET_KEY || "",
    },
  },

  // Usar estructura de directorios con app/
  srcDir: "app/",
  
  // SSR habilitado para SEO
  ssr: true,
  
  // Router configuration
  router: {
    options: {
      linkActiveClass: 'router-link-active',
      linkExactActiveClass: 'router-link-exact-active'
    }
  }
});