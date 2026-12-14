import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";

export default defineConfig({
  site: "https://mvxizzz.github.io",
  base: "/salvando-el-ramo-ql",
  integrations: [preact()],
});
