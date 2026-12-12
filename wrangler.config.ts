import { defineWranglerConfig } from "wrangler/experimental-config";

// Build settings for `cf-wrangler build` / `cf-wrangler dev` (pnpm build / pnpm dev).
// `cf build` can't be used here: it sees vite-plus in package.json and delegates to `vp build`,
// but Vite+ only runs the checks. So pnpm deploy builds with Wrangler, then runs `cf deploy --prebuilt`.
export default defineWranglerConfig({
	// Browser code is TypeScript in src/client/; this compiles it to public/js/ before
	// every build and dev run. public/js/ is not committed.
	build: {
		command: "./node_modules/.bin/tsc -p src/client",
	},
	assetsDirectory: "public",
});
