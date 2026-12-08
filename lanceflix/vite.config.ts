import { defineConfig, loadEnv } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

export default defineConfig(({ command, mode }) => {
  // Variáveis do ambiente (Vercel) têm prioridade sobre os arquivos .env.
  const env = { ...loadEnv(mode, process.cwd(), ""), ...process.env };
  // Supabase URL e chave publicável são públicas: expostas ao navegador no build.
  const publicEnv: Record<string, string> = {
    VITE_SUPABASE_URL: env['VITE_SUPABASE_URL'] || env['SUPABASE_URL'] || "",
    VITE_SUPABASE_PUBLISHABLE_KEY: env['VITE_SUPABASE_PUBLISHABLE_KEY'] || env['SUPABASE_PUBLISHABLE_KEY'] || "",
  };
  const define = Object.fromEntries(
    Object.entries(publicEnv).map(([key, value]) => [`import.meta.env.${key}`, JSON.stringify(value)]),
  );

  return {
    define,
    css: { transformer: "lightningcss" },
    resolve: {
      alias: { "@": `${process.cwd()}/src` },
      dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
    },
    server: { host: "::", port: 8080 },
    plugins: [
      tsConfigPaths({ projects: ["./tsconfig.json"] }),
      tailwindcss(),
      tanstackStart({ server: { entry: "server" } }),
      ...(command === "build" ? [nitro()] : []),
      viteReact(),
    ],
  };
});
