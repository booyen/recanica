import type { NextConfig } from "next";

const config: NextConfig = {
  // The proof fixtures are plain static pages in public/proof/<slug>/index.html.
  // Without a rewrite Next normalises the directory URL to a route and 404s.
  async rewrites() {
    return [
      { source: "/proof/ledger-console", destination: "/proof/ledger-console/index.html" },
      { source: "/proof/field-notes", destination: "/proof/field-notes/index.html" },
    ];
  },
};

export default config;
