# perkiestra

Drums from everywhere, played by people. Orchestral, ethnic and hybrid drums, all synthesized: no recordings inside. Up to eight kinds of
drums and 28 players stand around you, each with hands and habits of their own. What is not there yet you can make in the workshop.

VST3 for Windows, made for Ableton Live 12, and a program of its own for playing without one. Sibling of syntkiestra.

## Install

1. Download **[perkiestra-windows.zip](https://github.com/kiwkiwers/perkiestra/releases/latest/download/perkiestra-windows.zip)**. The link always
   leads to the newest version that passed its tests.
2. Unzip it and copy the whole `perkiestra.vst3` folder to `C:\Program Files\Common Files\VST3\`.
3. In Live: Options → Settings → Plug-Ins, turn on *Use VST3 Plug-In System Folders*, then *Rescan*. It appears under Plug-Ins → kiwkiwers.

To update, close Live, replace the folder and open Live again. The window needs Microsoft Edge WebView2, which is part of Windows 10 and 11.

## Playing

- **Keys**: every drum has an octave of its own, the first from C1 (note 36). C is always its low stroke, D the high one, and keys without a stroke play
  the nearest one, so a clip still makes sense with other drums. A drum keeps its octave when others come and go. *Side by side* above the keys puts
  all strokes next to each other instead. Velocity decides how hard a stroke is. Below the stage you choose what one key does: a stroke, a flam, a drag, a ruff, or a roll while you hold it.
- **Rhythms**: 112 from around the world, each with where it comes from. Press *play*: when the song runs, they go with the song. The mod wheel and
  *force* decide how hard the rhythm is played. *Human* is how much it is played by people: 100 % is what was measured on real drummers.
- **Drag to live** on the rhythm page puts the rhythm into a MIDI track. **Change it** turns it into a pattern of your own. It
  stays when you choose another ensemble, and *keep* gives it a name.
- **Look ahead** (bottom right) gives MIDI clips human timing as well. It adds 60 ms, which Live makes up for. Leave it off while you play by hand.
- **Outputs apart** sends every drum to an output of its own (3/4 to 17/18). The hall stays in the main one.

- **Tastes**: stay on the name of an ensemble, a drum or a rhythm for a moment and you hear a little of it. Nothing is changed by that, and nothing
  sounds while something plays. Switch it off at the bottom right.
- **Right-click** any control to type a value, put it back, or let something move it. *Lock* keeps a page as it is when you load something else or press
  *random mix*. A small square beside the name of a page says that something on it was changed. A click on it puts the page back.

## The workshop

Make a drum out of what drums are made of: a shape, how wide and how deep, the shell and how thick it is, the skin and how tight, wires, jingles, or
grains inside, and up to ten ways of playing it: with what, where, and what the hand does afterwards. The picture is drawn from the same numbers as the
sound. Pull at it to change the sizes, click it to strike it, drag a letter to where that stroke should land.

Begin with any drum there is, with an empty bench, or with *surprise me*. While the workshop is open only this drum is heard, by hand, from the keys, or
with the rhythm, and by as many players as you like. The ensemble waits, and a song that is exported meanwhile still has the ensemble in it. *Keep it* puts
the drum in the list with the others.

## Place

The stage is a picture from above. Drag a drum anywhere around you, or drag yourself: between the drums, behind them, or, with the strip on the
right, above and below them. The little handle turns your head. All of it can be automated in Live (*drum 1 around*, *you, forward*, *you, up* and
so on) and moved on the motion page.

Every sound takes its own time to each ear, is duller and softer when it is far away, bends its pitch when it passes by, and is answered by six
walls and a hall. There are twelve places, from a studio to a cistern, a forest and a gorge. The *mixer* on the ensemble page gives every drum its own
share of it. On the *place* page, say whether you listen on **headphones** or on **loudspeakers**. With headphones, choose the head that lets you
tell front from back best.

## Seaboard

Turn on MPE for the plugin in Live (right-click its title bar, *Enable MPE Mode*) and leave the Seaboard at a bend range of 48. Glide bends the skin,
slide moves along it, pressure swells a roll. On the tuning page, *play notes* lays one drum over the whole keyboard.

## What is kept where

Everything belongs to the Live project, drums you made or taught included. Ensembles, rhythms, drums and favourites you keep are also in
`Documents\perkiestra`, for all other projects.

## Building

`cmake -B build && cmake --build build --config Release --target perkiestra_VST3`. On Windows it needs Visual Studio 2022, LLVM (clang-cl builds the
engine) and the WebView2 package (see `.github/workflows/build.yml`). JUCE is fetched by itself.

| | |
|---|---|
| `engine/` | the sound. `Machine.h` is the whole instrument, `Synth.h` the way in |
| `ui/src/` | the window. `python3 tools/build_ui.py` makes `ui/index.html` out of it |
| `plugin/` | the host side |
| `tools/build_wasm.sh` | the engine for the page, which uses it to try things out in silence |
| `ui/src/recipes.js` | what drums are made of, and how sizes and materials become sound |
| `tests/` | `node tests/engine.mjs`, and two small hosts |

`ui/index.html` also runs in a browser, with everything except what needs a host.

## Built on

- [JUCE](https://juce.com) 8, under its own licence or AGPLv3.
- Measured heads from the [SADIE II database](https://www.york.ac.uk/sadie-project/database.html), University of York, Apache 2.0
  (`third_party/SADIE-II-LICENSE.txt`). `engine/Head.h` holds a shortened form: minimum phase, 48 samples, every fifteen degrees up and down.
- [Hanken Grotesk](https://github.com/marcologous/hanken-grotesk), SIL Open Font License (`third_party/HankenGrotesk-OFL.txt`).
- How people are early and late was measured on the BRID samba recordings and on tabla solos (Rohit and others), both on Zenodo, and compared with
  Jacoby, Polak and London 2021. Many drums were fitted to measurements of real ones, among them recordings from the
  Versilian Community Sample Library, the Philharmonia, FreePats, BRID and Freesound. Only numbers are in here, never sound.
