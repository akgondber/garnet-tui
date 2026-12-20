import { defineConfig } from "tsup";

export default defineConfig({
	entry: ["src/cli.tsx"],
	format: ["esm"],
	target: "node18",
	clean: true,
	minify: false, // Оставляем читаемым для удобной отладки стека ошибок
	sourcemap: true,
	banner: {
		js: "#!/usr/bin/env node",
	},
});
