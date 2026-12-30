# What changed

## 3.1.0

New
- several drums on the same keys. The names above the keyboard show who sits where: drag one onto the keys of another, and one key plays both, low
  strokes with low ones and sharp ones with sharp ones. Each keeps its own loudness, pitch and place. Drag it away again for keys of its own
- the *players* page: how far apart the players of a section are in *timing* and in *tone*, and how far apart they stand, for every drum or for all at once.
  All three can also be automated in Live
- modulators have a panel of their own at the right side of the window, which grows for it. Closed, they are badges in the margin. Drag a badge onto any
  control, on any page, or onto a drum on the stage. A control that is moved wears the badge, shows how far it goes and where it is right now. Drag the
  badge on the control for more or less, double-click takes it off
- they reach more: attack, sustain, resonance, density, ghost notes, dynamics, roll speed, reverse length, reverb distance and the three controls of the players page

Better
- sections sound like more people. Everybody's drum, stick, arm and timing used to differ very little and at random. Now they are spread evenly, so every player
  you add is a new one. Drums tuned to notes, like timpani and tabla, stay close to each other
- choosing another drum is not a step for undo any more
- small menus close when you click beside them

The modulation page is gone, and *rolls* moved to the sound pages. Projects made with 3.0 open as they were, but sections of several players sound looser and wider than before.
About 12 ms of *timing* and ±0.7 st of *tone* on the players page is as tight as they were.

## 3.0.1

- the window went back to the first ensemble every time it was opened, and took the settings of the project along. Now it says nothing before the plugin has told
  it what there is, and everything is as you left it: drums, sound, all four patterns, modulation, the page you were on, also after undo and a / b
- every build opens a project, closes and opens the window again and compares everything

## 3.0.0

New
- a sequencer with a view of its own, after the one in ciperki: one row for every drum that unfolds into its strokes, four patterns that can also be held by
  keys (C-1 to D♯-1), splits, chance, grace notes, timing, a length and a grid for every row, roll, density, swing, grooves that can be borrowed, half and double speed, recording
- one browser for ensembles, rhythms and drums: search, categories, tags, favourites, yours. Rhythms that suit the drums on the stage come first
- right-click on the stage opens the drum collection for that spot, drums can be dragged from the list onto the stage, the delete key takes one away,
  right-click on a drum swaps, copies or removes it
- coarse, fine, attack and sustain for every drum, in one table
- drums from the workshop are presets: save, save over, step through them, search
- presets that come with perkiestra cannot be written over or deleted. Yours can be renamed and deleted
- Ctrl+Z and Ctrl+Y

Better
- the mod wheel also moves held rolls
- the sliders for silk and rust, wool and porcelain, polyester and bark did not move when they were dragged. They do now
- shorter and more familiar names for the controls, in the window and in Live
- ensembles and rhythms are separate: another ensemble plays the rhythm you have
- two changes in quick succession are two steps for undo

Gone
- the tuning page with its scales. Coarse and fine took its place

Projects made with 2.0.0 open with their drums and their rhythm. Automation of *in tune* is gone.

## 2.0.0

New
- the workshop: make a drum out of shapes, sizes, skins, shells and ways of playing, see it, hear it alone or with several players, keep it
- twelve more drums, 38 now: congas, bongos, pandeiro, surdo, repique with tamborim, cajón, bells and claves, shakers and maracas, djembe, dunun with
  its bell, talking drum, taiko. Eleven more ensembles and six more rhythms, with parts written for these drums
- twelve places instead of one hall: concert hall, studio, wooden room, church, temple, cave, cistern, courtyard, tent, forest, open land, gorge
- six pages instead of thirteen. A mark on a page that was changed, one click puts it back
- tastes: hear a little of an ensemble, a drum or a rhythm before you choose it
- a small mixer, solo, and a share of the hall for every drum
- locks, favourites, and a right-click on any control: type a value, put it back, let something move it
- rhythms of your own stay when the ensemble changes, and can be kept under a name
- an ensemble brings a rhythm that suits it, unless something plays or you chose the rhythm yourself

Better
- every drum has an octave of its own and keeps it, and the same key is always the same kind of stroke
- nobody stands around: a drum without a part of its own in a rhythm goes along with the one that suits it
- partials that ring for long could grow instead of fade when the pitch was bent far up. They fade now
- a drum that was muted while it was silent could still be heard a little on its next stroke

Projects made with 1.0.0 open, but sound different.

## 1.0.0

The first version.

- 26 drums with 113 strokes, 35 ensembles, 106 rhythms, all synthesized
- a stage all around you: drums and listener move left and right, near and far, up and down, for headphones and for loudspeakers
- human timing measured on real drummers, for the rhythms and, with look ahead, for MIDI clips
- character from real to synth, three pairs of materials, layers, effects, backwards strokes, long rolls, motion, morph, tuning with scala files
- teach it a drum from a recording, take a loop apart, forty ideas
- every important control can be automated, eight separate outputs, rhythms as MIDI, Seaboard
