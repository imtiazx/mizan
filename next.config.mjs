/** @type {import('next').NextConfig} */
const nextConfig = {
  // Plain files in out/. No server is needed.
  output: "export",
  // Mizan is one folder of imtiazx.com. The same path stands in lib/site.ts and wrangler.jsonc.
  basePath: "/lab/mizan",
  reactStrictMode: true,
  // Next.js would otherwise write its own notes into AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
};
export default nextConfig;
