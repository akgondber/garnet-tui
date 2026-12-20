import { parseArgs } from "node:util";
import { render } from "ink";
import { App } from "./App";

const { values } = parseArgs({
	options: {
		host: { type: "string", short: "h", default: "127.0.0.1" },
		port: { type: "string", short: "p", default: "6379" },
		password: { type: "string", short: "a" },
		pattern: { type: "string", short: "s", default: "*" },
		help: { type: "boolean", default: false },
	},
});

if (values.help) {
	console.log(`
Garnet / Redis Split-Screen TUI Client

Usage:
  garnet-tui [options]

Опции:
  -h, --host <host>        Server host (default: 127.0.0.1)
  -p, --port <port>        Server port (default: 6379)
  -a, --password <pass>    Authentication password (if enabled)
  -s, --pattern <pattern>  PSUBSCRIBE pattern (default: *)
      --help               Show this help message
`);
	process.exit(0);
}

render(
	<App
		host={values.host ?? "127.0.0.1"}
		port={Number(values.port)}
		password={values.password}
		pattern={values.pattern ?? "*"}
	/>,
);
