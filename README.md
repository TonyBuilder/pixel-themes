# Pixel Themes

Animated pixel-art themes for the Claude desktop app. Everything is drawn in code: no image files, no audio files.

## The themes

Themes come in seasons. Christmas is here now, and winter, spring, summer and autumn are planned.

### Christmas

#### Pixel Village

![A snowy village at night with a cabin, a campfire, a frozen pond and a big tree](docs/christmas/village.png)

A snowy village with a campfire, a skater, a snowman and a sleigh that flies past now and then. It sounds of soft wind and far bells, and a click throws a snowball.

#### Pixel Cabin

![The inside of a log cabin with a tree, gifts, bookshelves, a fireplace and an armchair](docs/christmas/cabin.png)

The inside of a log cabin. One mascot reads by the fire, one toasts a marshmallow, one jumps out of a gift box and one is tangled in the lights. It sounds of a fire that cracks now and then, with faint wind behind the windows, and a click throws sparks.

#### Pixel Slopes

![A ski slope at dusk with a lodge, a ramp, a chairlift and three judges](docs/christmas/slopes.png)

A ski slope at dusk. One mascot skis and one rides a board: they race down the hill and jump off the ramp, and the board does a flip. Three judges watch them fly, others take the chairlift, and one landed in the snow head first. It sounds of light wind and far skis, and a click throws a snowball.

#### Pixel Workshop

![A toy workshop with a big red machine, a conveyor belt, shelves and a sleigh outside](docs/christmas/workshop.png)

A toy workshop. A big machine sends toys down a belt, one mascot pulls its lever, one paints a rocking horse, one is tangled in ribbon and one checks a long list. Point at the machine and it speeds up. It sounds of a ticking clock and a small hammer now and then, and a click throws confetti.

#### Pixel Market

![A Christmas market with stalls, a town hall, a carousel, a tall tree and singers](docs/christmas/market.png)

A town square in the evening, with gingerbread and cocoa stalls, a carousel and three carol singers. Windows light up near the cursor, and the carousel turns faster when you point at it. It sounds of a far murmur and a slow music box, and a click throws a snowball.

#### Pixel Pole

![The North Pole under green northern lights with an igloo, penguins and a sleeping polar bear](docs/christmas/pole.png)

The North Pole under moving northern lights, which burn brighter where you point. One mascot fishes through the ice, one feeds penguins, one looks through a telescope and one paddles by in a kayak. It is the quietest of the set: low wind and a rare high note. A click throws a snowball.

#### Pixel Train

![The inside of a night train with four windows, a card game, a tea trolley and a long seat](docs/christmas/train.png)

A night train through the snow. Mountains, houses, firs and telegraph poles go by outside while the mascots play cards, serve tea and sleep. Point at an outer window and the train speeds up. It sounds of a low rumble and a joint in the rails now and then, and a click throws a snowball.

*The pictures show the backdrops on their own. The chat sits over the middle, so the details stand at the sides.*

### All of them have

- A backdrop that answers the mouse: the cursor carries a warm light, the mascots watch it, and they show a heart when it visits.
- Matching colors for messages and tool calls. The themes are dark only.
- Quiet background sound and short cues. They play only when you turn sound on with the app's speaker button.

## Install

You need a version of Claude Code that supports plugins with themes. This one was built and tested with 2.1.358 on Windows 11.

**Claude desktop app:** click **+** next to the message box, then **Plugins**, then **Add marketplace**. Enter `TonyBuilder/pixel-themes`, then choose **Add plugin**.

**Claude Code in a terminal**, at the prompt:

```
/plugin install pixel-themes --marketplace TonyBuilder/pixel-themes
```

**From a shell:**

```
claude plugin install pixel-themes --marketplace TonyBuilder/pixel-themes
```

Pixel Village turns on by itself in the next session. The backdrop shows in the desktop app, not in the terminal.

## Use

Type `/pixel` in the message box. The menu lists every choice and narrows as you type: `/pixel-christmas` leaves the Christmas themes. Pick one, or run `/pixel` alone to open the panel.

| Command | What it does |
| --- | --- |
| `/pixel` | Opens the panel: settings first, then the themes by season |
| `/pixel-christmas` | Lists that season's themes and opens the panel |
| `/pixel-christmas-village` | Turns on Pixel Village |
| `/pixel-christmas-cabin` | Turns on Pixel Cabin |
| `/pixel-christmas-slopes` | Turns on Pixel Slopes |
| `/pixel-christmas-workshop` | Turns on Pixel Workshop |
| `/pixel-christmas-market` | Turns on Pixel Market |
| `/pixel-christmas-pole` | Turns on Pixel Pole |
| `/pixel-christmas-train` | Turns on Pixel Train |
| `/pixel-default` | Goes back to Claude's own look |
| `/pixel-animations` | Turns all motion on or off |
| `/pixel-cursor` | Turns the cursor effect on or off |
| `/pixel-buttons` | Shows or hides quick buttons above the message box |

Spaces work in place of dashes, and the season can be left out: `/pixel christmas cabin` and `/pixel cabin` do the same.

Your choices are kept for later sessions. Sessions that are already open pick them up when they restart.

## Good to know

- With animations off, the scene freezes in place. The graphics card still draws the still picture.
- If your system is set to reduce motion, you see a still picture.
- In a narrow window the left side of the scene is cut first.

## Make your own

The set is built to grow: each theme is one folder in its season. [CONTRIBUTING.md](CONTRIBUTING.md) shows how to run the plugin from a folder, change the drawing and add a theme.

## Credits

- The idea of an animated scene with ambient sound came from [space-cowboy](https://github.com/KayZedd/space-cowboy) by KayZedd. No code or art was copied from it.
- `hooks/make-colors.js` and `hooks/make-colors.d.ts` come from Claude Code's plugin authoring kit and are included unchanged.

This is an unofficial fan project. It is not made or endorsed by Anthropic. Claude and its mascot belong to Anthropic.

## License

[MIT](LICENSE), for the code and drawings made for this project. It does not cover the two `make-colors` files or Anthropic's name and mascot.
