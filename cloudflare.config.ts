import { bindings, defineConfig, triggers } from "cf/config";

// Deploy configuration, read by `cf deploy` (migrated from wrangler.jsonc; see DECISIONS.md D30).
// Build settings (static assets directory, the src/client compile step) live in wrangler.config.ts.
export default defineConfig({
	worker: {
		name: "doe-social",
		compatibilityDate: "2026-09-01",
		entrypoint: "src/index.ts",
		observability: {
			enabled: true,
		},
		triggers: [
			// Everything under doe.social. Static files in public/ (favicons, fonts, the
			// static donation pages) are served first; any other path reaches the Worker.
			triggers.fetch({
				pattern: "doe.social/*",
				zone: "doe.social",
			}),
		],
		env: {
			// Cloudflare Access app protecting /admin. The Worker re-checks the
			// Access JWT itself, so /admin stays closed if Access is misconfigured.
			ACCESS_TEAM_DOMAIN: bindings.text("quiet-scene-60a8.cloudflareaccess.com"),
			ACCESS_AUD: bindings.text("090f8b8ffeca714f5f2749a3ddad0a8b53b85cdd31687d005a23925fbf53b78a"),
			DUB_DOMAIN: bindings.text("dub.sh"),
			// Secrets (wrangler secret put <NAME>):
			// rk_live_... restricted, read-only: Checkout Sessions, Payment Intents, Payment Links, Subscriptions.
			STRIPE_API_KEY: bindings.secret(),
			// rk_live_... restricted, write: Products, Prices, Payment Links. Used only by /admin, to create
			// a campaign's product and links; public pages never see it.
			STRIPE_ADMIN_KEY: bindings.secret(),
			// dub_... workspace key, links read + write.
			DUB_API_KEY: bindings.secret(),
			// One key per live page: slug -> PageConfig (see src/pages.ts).
			PAGES: bindings.kv({
				id: "aec227cee2764281b239af7fc71f2a23",
			}),
			ASSETS: bindings.assets(),
		},
	},
});
