# perkiestra

Drums from everywhere, played by people. Orchestral, ethnic and hybrid drums, all synthesized: no recordings inside. Up to eight kinds of
drums and 28 players stand around you, each with hands and habits of their own.

VST3 for Windows, made for Ableton Live 12, and a program of its own for playing without one. Sibling of syntkiestra.

## Install

1. Download **[perkiestra-windows.zip](https://github.com/kiwkiwers/perkiestra/releases/latest/download/perkiestra-windows.zip)**. The link always
   leads to the newest version that passed its tests.
2. Unzip it and copy the whole `perkiestra.vst3` folder to `C:\Program Files\Common Files\VST3\`.
3. In Live: Options → Settings → Plug-Ins, turn on *Use VST3 Plug-In System Folders*, then *Rescan*. It appears under Plug-Ins → kiwkiwers.

To update, close Live, replace the folder and open Live again. The window needs Microsoft Edge WebView2, which is part of Windows 10 and 11.

## Playing

- **Keys**: the first drum starts at C1 (note 36), one key for every stroke, then the next drum. The keyboard in the window shows which is which.
  Velocity decides how hard a stroke is. Below the stage you choose what one key does: a stroke, a flam, a drag, a ruff, or a roll while you hold it.
- **Rhythms**: 106 from around the world, each with where it comes from. Press *play*: when the song runs, they go with the song. The mod wheel and
  *force* decide how hard the rhythm is played. *Human* is how much it is played by people: 100 % is what was measured on real drummers.
- **Drag to live** on the rhythm page puts the rhythm into a MIDI track. **Change it** turns it into a pattern of your own.
- **Look ahead** (bottom right) gives MIDI clips human timing as well. It adds 60 ms, which Live makes up for. Leave it off while you play by hand.
- **Outputs apart** sends every drum to an output of its own (3/4 to 17/18). The hall stays in the main one.

## Place

The stage is a picture from above. Drag a drum anywhere around you, or drag yourself: between the drums, behind them, or, with the strip on the
right, above and below them. The little handle turns your head. All of it can be automated in Live (*drum 1 around*, *you, forward*, *you, up* and
so on) and moved on the motion page.

Every sound takes its own time to each ear, is duller and softer when it is far away, bends its pitch when it passes by, and is answered by six
walls and a hall. On the *place* page, say whether you listen on **headphones** or on **loudspeakers**. With headphones, choose the head that lets you
tell front from back best.

## Seaboard

Turn on MPE for the plugin in Live (right-click its title bar, *Enable MPE Mode*) and leave the Seaboard at a bend range of 48. Glide bends the skin,
slide moves along it, pressure swells a roll. On the tuning page, *play notes* lays one drum over the whole keyboard.

## What is kept where

Everything belongs to the Live project, drums you taught included. Ensembles you save and drums you teach are also kept in `Documents\perkiestra`.

## Building

`cmake -B build && cmake --build build --config Release --target perkiestra_VST3`. On Windows it needs Visual Studio 2022, LLVM (clang-cl builds the
engine) and the WebView2 package (see `.github/workflows/build.yml`). JUCE is fetched by itself.

| | |
|---|---|
| `engine/` | the sound. `Machine.h` is the whole instrument, `Synth.h` the way in |
| `ui/src/` | the window. `python3 tools/build_ui.py` makes `ui/index.html` out of it |
| `plugin/` | the host side |
| `tools/build_wasm.sh` | the engine for the page, which uses it to try things out in silence |
| `tests/` | `node tests/engine.mjs`, and two small hosts |

`ui/index.html` also runs in a browser, with everything except what needs a host.

## Built on

- [JUCE](https://juce.com) 8, under its own licence or AGPLv3.
- Measured heads from the [SADIE II database](https://www.york.ac.uk/sadie-project/database.html), University of York, Apache 2.0
  (`third_party/SADIE-II-LICENSE.txt`). `engine/Head.h` holds a shortened form: minimum phase, 48 samples, every fifteen degrees up and down.
- [Hanken Grotesk](https://github.com/marcologous/hanken-grotesk), SIL Open Font License (`third_party/HankenGrotesk-OFL.txt`).
- How people are early and late was measured on the BRID samba recordings and on tabla solos (Rohit and others), both on Zenodo, and compared with
  Jacoby, Polak and London 2021. Many drums were fitted to measurements of real ones. Only numbers are in here, never sound.
