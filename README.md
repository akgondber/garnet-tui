# garnet-tui [![NPM version][npm-image]][npm-url] [![Build Status][ci-image]][ci-url]

> A lightweight, split-screen Terminal User Interface (TUI) client for Microsoft Garnet and Redis.

![screenshot](https://raw.githubusercontent.com/akgondber/garnet-tui/main/media/screenshot.png)

## Installation

### Run without installing (`npx`)

```bash
npx garnet-tui
```

### Global installation

```bash
npm install -g garnet-tui
```

Once installed globally, you can launch it using either `garnet-tui` or the short alias `gtui`:

```bash
gtui
```

---

## Usage & CLI Options

Connect to a local Garnet/Redis instance on default `127.0.0.1:6379` and subscribe to all channels (`*`):

```bash
garnet-tui
```

### Options

| Flag                  | Alias | Default     | Description                           |
| :-------------------- | :---- | :---------- | :------------------------------------ |
| `--host <host>`       | `-h`  | `127.0.0.1` | Server hostname or IP address         |
| `--port <port>`       | `-p`  | `6379`      | Server port                           |
| `--password <pass>`   | `-a`  | -           | Authentication password (if required) |
| `--pattern <pattern>` | `-s`  | `*`         | Channel pattern for `PSUBSCRIBE`      |
| `--help`              | -     | -           | Display help message and exit         |

### Examples

Subscribe only to Redis/Garnet keyspace notifications on database `0`:

```bash
gtui -h 127.0.0.1 -p 6379 -s "__keyspace@0__:*"
```

Connect to a password-protected remote instance:

```bash
gtui -h 10.0.0.12 -p 6380 -a mySecretPassword
```

---

## Keyboard Shortcuts

| Shortcut             | Action                                              |
| :------------------- | :-------------------------------------------------- |
| `Enter`              | Execute command                                     |
| `Tab`                | Autocomplete Redis/Garnet command                   |
| `↑` / `↓`            | Browse command history                              |
| `Ctrl + W`           | Toggle line wrapping (`ON` / `OFF`) for long values |
| `Ctrl + P`           | Pause / Resume incoming `PSUBSCRIBE` stream         |
| `Ctrl + L`           | Clear both event stream and command output panes    |
| `Ctrl + C` or `exit` | Disconnect and quit                                 |

## License

MIT © [Rushan Alyautdinov](https://github.com/akgondber)

[npm-image]: https://img.shields.io/npm/v/garnet-tui.svg?style=flat
[npm-url]: https://npmjs.org/package/garnet-tui
[ci-image]: https://github.com/akgondber/garnet-tui/actions/workflows/ci.yml/badge.svg?branch=main
[ci-url]: https://github.com/akgondber/garnet-tui/actions/workflows/ci.yml
