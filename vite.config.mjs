import { cpSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, loadEnv } from "vite";

function getHtmlEntries(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === "dist") return [];
      return getHtmlEntries(path);
    }
    return entry.isFile() && entry.name.endsWith(".html") ? [path] : [];
  });
}

function injectApiUrl(apiUrl) {
  return {
    name: "smart-campus-api-url",
    transformIndexHtml(html) {
      const script = `<script>window.SMART_CAMPUS_API_URL = ${JSON.stringify(apiUrl)};</script>`;
      return html.replace("</head>", `  ${script}\n</head>`);
    },
  };
}

function copyClassicScripts() {
  return {
    name: "copy-classic-scripts",
    writeBundle(outputOptions) {
      const outputDirectory = outputOptions.dir || resolve(process.cwd(), "dist");
      cpSync(resolve(process.cwd(), "js"), resolve(outputDirectory, "js"), { recursive: true });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const configuredApiUrl = env.VITE_API_URL?.trim();
  if (process.env.VERCEL && mode === "production" && !configuredApiUrl) {
    throw new Error("Set VITE_API_URL in the Vercel project environment variables.");
  }
  const apiUrl = configuredApiUrl || "http://localhost:7630/api";

  return {
    plugins: [injectApiUrl(apiUrl), copyClassicScripts()],
    build: {
      rollupOptions: {
        input: getHtmlEntries(process.cwd()),
      },
    },
  };
});
