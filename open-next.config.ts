import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Every page on this site is static, so no incremental cache (R2/KV) is needed.
// If you later add ISR or `revalidate`, add an R2 cache here:
// https://opennext.js.org/cloudflare/caching
export default defineCloudflareConfig({});
