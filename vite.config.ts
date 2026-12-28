import { defineConfig, type Plugin } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

// Set by the GitHub Pages workflow, e.g. "/malavika-prince-wedding/".
const pagesBase = process.env["PAGES_BASE"];

// GitHub Pages serves the site from a sub-folder, so root paths to public files need the prefix.
function prefixPublicPaths(base: string): Plugin {
  return {
    name: "prefix-public-paths",
    enforce: "pre",
    transform(code, id) {
      if (!/\/src\/.*\.(tsx?|css)(\?.*)?$/.test(id)) return null;
      return code.replace(/(["'(])\/(site-assets\/|favicon\.ico)/g, `$1${base}$2`);
    },
  };
}

export default defineConfig(({ command }) => ({
  base: pagesBase ?? "/",
  server: { host: "::", port: 8080 },
  resolve: { dedupe: ["react", "react-dom", "@tanstack/react-router", "@tanstack/react-start"] },
  plugins: [
    ...(pagesBase ? [prefixPublicPaths(pagesBase)] : []),
    tsConfigPaths(),
    tanstackStart({
      server: { entry: "server" },
      // GitHub Pages only serves files, so render the page to HTML at build time.
      ...(pagesBase ? { prerender: { enabled: true, crawlLinks: false } } : {}),
    }),
    viteReact(),
    tailwindcss(),
    // Nitro picks the right output (Vercel, Node, ...) automatically at build time.
    ...(command === "build" && !pagesBase ? [nitro()] : []),
  ],
}));
