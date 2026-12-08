# amber-arcade

A theme for the Claude desktop app: amber phosphor text on a near-black screen, like an old CRT terminal, over a slow drifting field of small square stars in early-1980s arcade colors.

## What it changes

- **Text:** amber on near-black, in a monospaced font.
- **Background:** three layers of pixel stars (white, cyan, yellow, blue, red and magenta) drifting slowly downward with a gentle twinkle, plus a faint amber glow in the middle. With reduced motion turned on, it is a still starfield.
- **Accents:** cyan for links and highlights, red for errors, green for success, yellow for warnings, magenta for extras.
- **Your messages:** a square box with an amber outline.
- **Tool rows:** a square box with an arcade-blue outline and cyan text.

The theme is dark only. Permission prompts, code blocks and the message box keep the app's own shapes and pick up the colors. It draws in the desktop and mobile apps; the terminal and editors show no theme.

## Install

At the prompt of a terminal session:

```
/plugin install amber-arcade --marketplace ichabodcrane357-png/amber-arcade
```

Answer `y` to add the marketplace, then choose a scope (the user scope applies it to every session).

From a shell:

```
claude plugin install amber-arcade --marketplace ichabodcrane357-png/amber-arcade
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, then Manage plugins. On the Plugins page choose Add marketplace, enter `ichabodcrane357-png/amber-arcade` as the URL and press Sync, then add the amber-arcade plugin.

## Changing the colors

Everything is in `hooks/register.tsx`. The amber and the surface colors are at the top, the star colors are in `STAR_COLORS`, and the drift speed of each star layer is its `seconds` value (larger is slower). `hooks/make-colors.js` is the palette helper that ships with Claude Code's plugin-authoring skill; leave it as it is.

## License

MIT. See `LICENSE`.
