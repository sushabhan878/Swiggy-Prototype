export default {
  plugins: [
    {
      name: "lucide-client-only",
      enforce: "pre",
      apply: "build",
      transform(code, id) {
        if (id.includes("/lucide-react/dist/esm/"))
          return code.replace(/^"use client";/m, "");
      },
    },
  ],
  server: {
    open: process.env.AH_OPEN === "true",
    strictPort: true,
    proxy: {
      "/api": {
        changeOrigin: false,
        target: "http://127.0.0.1:" + (process.env.MCP_PORT || 3001),
      },
    },
  },
};
