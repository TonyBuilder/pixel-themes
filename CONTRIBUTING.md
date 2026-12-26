# Contributing

Bug reports, fixes and new themes are welcome.

## Run it from a folder

```
git clone https://github.com/TonyBuilder/pixel-themes
claude --plugin-dir ./pixel-themes
```

There is nothing to install or build. The drawing tools need Node.js 22.18 or newer.

Before you open a pull request, run both checks from the plugin's folder:

```
claude plugin validate .
claude plugin test .
```

Loading the plugin also makes Claude Code write its typings to `.claude-plugin/types/`. After that, `tsc -p .` checks the types. That folder is not committed.

## Where things are

| Path | What it holds |
| --- | --- |
| `hooks/register.tsx` | The `/pixel` command, the panel, the quick buttons and the backdrop |
| `hooks/register.test.tsx` | Tests |
| `hooks/themes/index.ts` | The seasons, in the panel's order |
| `hooks/themes/<season>/index.ts` | The season's themes: `christmas`, `winter`, `spring`, `summer`, `autumn` |
| `hooks/themes/types.ts` | What a theme and a season are made of |
| `hooks/themes/<season>/<id>/index.ts` | Colors, message style and sound |
| `hooks/themes/<season>/<id>/scene.ts` | The still drawing. **Generated**, don't edit |
| `hooks/themes/<season>/<id>/magic.ts` | A shader for everything that moves or answers the mouse |
| `tools/<season>/<id>.mjs` | Draws the theme's scene and moving sprites |
| `tools/art.mjs` | The grid, palette, packing, mascots and hats the drawings share |
| `tools/preview.mjs` | Renders the shader to a PNG without a GPU |
| `docs/<season>/<id>.png` | The README's pictures |
| `types/index.d.ts` | The settings the plugin keeps |

## Change a scene

These steps use the Christmas village. For another theme, put its season and id in place of `christmas/village`.

1. Edit `tools/christmas/village.mjs`. The scene is a grid of 384 by 216 cells, and `r(x, y, width, height, color)` paints a rectangle on it.
2. Write the new drawing. This also updates the sprites inside `magic.ts`:

   ```
   mkdir out
   node tools/christmas/village.mjs out/scene.svg
   ```

3. Open `out/scene.svg` in a browser to see the still part.
4. To see the moving part, render it at 98 seconds, here with the mouse at 1400, 600:

   ```
   node tools/preview.mjs christmas/village out/magic.png 1920 1080 98 1400 600
   ```

   The PNG is see-through. Lay it over the SVG at the same size for the full picture.

Two things to keep in mind:

- The chat covers the middle of the window, so put details left of x 120 or right of x 270.
- The style is flat: big blocks, one color and one darker side, no dithering.

## Add a theme

1. Make a folder in its season, such as `hooks/themes/winter/<id>`, with an `index.ts` that exports a `PixelTheme`. A copy of an existing theme is a good start. Its drawing goes in `tools/winter/<id>.mjs`, which ends in `write('winter/<id>', …)`.
2. Pick an `id`. It is the last part of its command, `/pixel-<season>-<id>`, and `backdrop.scene` must be the same word. Use lowercase letters and digits only: a dash would split it in the slash menu. It has to be unique across all seasons. Don't use a season's name, `default`, `animations`, `cursor` or `buttons`.
3. Add the theme to the list in its season's `index.ts`. The panel and the command find it there, and a season shows up with its first theme.
4. If your theme has a shader, add a case for it in the `Backdrop` hook in `hooks/register.tsx`. Claude Code needs each shader's path written out in its element.

To add a season, make its folder with an `index.ts` and list it in `hooks/themes/index.ts`.

A scene must stay under 110,000 characters. The tests check that.

By sending a contribution you agree to release it under the MIT license.
