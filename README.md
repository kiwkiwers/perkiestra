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
  all strokes next to each other instead. **Layer drums** by dragging a name above the keyboard onto the keys of another drum: one key then plays both,
  low strokes with low ones, sharp ones with sharp ones. Drag it away again, or right-click it, for keys of its own. Velocity decides how hard a stroke is. Below the stage you choose what one key does: a stroke, a flam, a drag, a ruff, or a roll while you hold it.
- **Play** plays the pattern in the sequencer. When the song runs, it goes with the song. The mod wheel and *dynamics* decide how hard the pattern and
  held rolls are played. Single strokes follow velocity only.
- **Look ahead** (bottom right) gives MIDI clips human timing as well. It adds 60 ms, which Live makes up for. Leave it off while you play by hand.
- **Separate outputs** sends every drum to an output of its own (3/4 to 17/18). The reverb stays in the main one.
- **Right-click** any control to type a value, put it back, or let something move it. *Lock* keeps a page as it is when you load something else or press
  *random*. A small square beside the name of a page says that something on it was changed. A click on it puts the page back.
- Ctrl+Z and Ctrl+Y undo and redo while the window has the keyboard.

## The stage

A picture from above. Drag a drum anywhere around you. **Right-click an empty spot** and the drum collection is ready for you to type: what you choose
comes to stand there. You can also drag a drum from the list onto the stage. **Delete** takes the chosen drum away, right-click on a drum swaps, copies,
mutes or removes it.

## Presets

Ensembles, rhythms and drums share one browser: search for names, places or tags, choose a category, mark favourites. Arrow keys go through the list,
Enter takes one and closes. Rest on a name and you hear a little of it (*preview*, bottom right), unless something plays.

Ensembles and rhythms are separate presets: another ensemble plays the rhythm you have, and the rhythms that suit it come first in the list. What comes with
perkiestra cannot be changed or deleted. Saving always makes one of yours, and yours can be saved over, renamed and deleted.

## The sequencer

One row for every drum. Click a step to put a stroke in or take it out, drag it up or down for how hard, drag along the row for more of them. Unfold a
drum for a row for each of its strokes. Right-click a step for another kind of stroke, splits, chance and grace notes. The bars below show the chosen row in detail:
strength, splits, chance, grace notes, timing.

- *Grid* and *length* change all rows, *step* and *length* below only the chosen one. The number beside a name is its length: rows of different length
  drift past each other.
- Four patterns. The keys C-1 to D♯-1 play them for as long as they are held.
- *Roll* makes a new version of a rhythm, from safe to *wild*. *From here* takes what you hear as the new beginning.
- *Ghost notes* are the small strokes players add by themselves, the outlines in the grid. *Density* leaves out the soft strokes first. *Humanize* at 100 % is
  what was measured on real drummers. *Groove* is the uneven timing a rhythm has where it comes from, where somebody has measured it. It can be borrowed for any other.
- *Record* writes down what you play. *Drag to live* puts the pattern into a MIDI track.

112 rhythms from around the world are in the list, each with where it comes from.

## The workshop

Make a drum out of what drums are made of: a shape, how wide and how deep, the shell and how thick it is, the skin and how tight, wires, jingles, or
grains inside, and up to ten ways of playing it: with what, where, and what the hand does afterwards. The picture is drawn from the same numbers as the
sound. Pull at it to change the sizes, click it to strike it, drag a letter to where that stroke should land.

Begin with any drum there is, with a *new* one, or with a *random* one. While the workshop is open only this drum is heard, by hand, from the keys, or
with the pattern, and by as many players as you like. The ensemble waits, and a song that is exported meanwhile still has the ensemble in it. *Save* makes it a
preset: it is in every list of drums, and the arrows step through all of them.

## Sound

*Shape* has a line for every drum: coarse and fine pitch, attack and sustain. Attack makes the strike itself stronger or softer, sustain what rings after it.
Below are decay, noise and resonance, for every drum or only the chosen one, and next to it *material*, *synth* and *effects*.

## Players

Up to twelve people play one drum. On the *players* page, *timing* says how far apart they strike, from one hand to a loose crowd, *tone* how much their drums,
sticks and arms differ, and *spacing* how far apart they stand. Every line is one drum, the last one changes all of them. The picture at the end of a line shows
one stroke: every square is a player, from left to right in time, higher and lower drums above and below. Three or four players are often enough for a big sound now.

## Modulators

Things that move controls by themselves or by your hand: lfo, drift, steps, follower, velocity, random, envelope, ramp, pressure, mod wheel. Up to eight at once. They live
in a panel at the right side of the window. The arrow in the corner opens it, and the window grows for it.

Drag a round badge, or the name of a new one, **onto any control**, or onto a drum on the stage and choose what of it should move. Hold it over the name of a page to open that page
on the way. A control that is moved wears the badge: the coloured line is how far it goes, the white mark is where it is right now. Drag the badge up or down for more or less,
double-click it to take it off. Rest on a modulator, and everything it moves lights up.

## Space

Drag a drum anywhere around you, or drag yourself: between the drums, behind them, or, with the strip on the
right, above and below them. The little handle turns your head. All of it can be automated in Live (*drum 1 direction*, *you, forward*, *you, up* and
so on) and moved by modulators.

Every sound takes its own time to each ear, is duller and softer when it is far away, bends its pitch when it passes by, and is answered by six
walls and a hall. There are twelve rooms, from a studio to a cistern, a forest and a gorge. The *mixer* gives every drum its own
share of the reverb. On the *position* page, say whether you listen on **headphones** or on **loudspeakers**. With headphones, choose the head that lets you
tell front from back best.

## Seaboard

Turn on MPE for the plugin in Live (right-click its title bar, *Enable MPE Mode*) and leave the Seaboard at a bend range of 48. Glide bends the skin,
slide moves along it, pressure swells a roll.

## What is kept where

Everything belongs to the Live project, drums you made included. Ensembles, rhythms, drums and favourites you save are also in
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
