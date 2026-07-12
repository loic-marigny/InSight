import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

function getBasePath() {
  if (!process.env.GITHUB_ACTIONS) {
    return "/";
  }

  const repository = process.env.GITHUB_REPOSITORY;
  const repoName = repository?.split("/")[1];
  return repoName ? `/${repoName}/` : "/";
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  base: getBasePath(),
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
