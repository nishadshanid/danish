# Animation tips for Danish & Jack

These tips are adapted from the [Claude Animation Base](https://github.com/JohnHeibel/ClaudeAnimationBase) guide (MIT) and translated for this channel. That guide is about p5.js and Clawd; these notes keep only what applies to our Remotion and 2D/2.5D setup. Channel rules in `CLAUDE.md` take precedence.

**What we changed from the original:** it says "no text", but our videos *need* Malayalam and English on-screen text. We keep the spirit of that rule: **the picture must tell the story on its own, and text must never just repeat what the picture already shows.**

## 1. Timing: model the viewer
In this channel, the voice sets each shot's length (`sync_voice.py`). So the tips below are about fitting *reads* inside a line, not about choosing the shot length.
- **Write the reads.** For each shot in the plan, list what the viewer must understand, in order: for example, Danish points → the prop appears → the label lands. Every read needs time for the eye to find it, time to understand it, and a short moment to register.
- **One read at a time.** Never start a new read while the last one is still landing. Show the cause first, then the reaction, never both at once.
- **Fast actions, slow meanings.** A motion can be quick if it is anticipated. What it *means* needs a hold. Rhythm comes from the contrast between quick moves and held moments; one constant speed makes a shot flat.
- **Lead the eye** before an important read. Danish looks at it or points at it, it moves or glows first, or the camera pushes toward it.
- **The last shot needs time to land** before the end card. Don't cut the final read short.
- **Watch for:** a shot that is so busy no single read lands. That is the "everything at one brisk speed" failure, and it is the most common one.

## 2. Something happens in every shot
- Every shot needs an **event**: something changes between the first frame and the last. "Danish stands next to a card" is not a shot. Plan one visual idea or gag per shot.
- **One focal action at a time.** Give it a clear silhouette and nothing competing with it.
- **Cause, then reaction.** When something pops in, Danish (or Jack) reacts with a pose change, a lean or a glance. The reaction is often the best part, so give it a beat.
- **Pay it off.** Anything you set up must be resolved on screen, in the same shot or a later one.

## 3. Alive
- **Nothing is ever fully still.** Keep `bob`/breath on the mascots, and keep a slow camera drift or push, particles and parallax layers moving. A frozen frame reads as a bug.
- **Pose changes are acted, not snapped.** Use the `poses` timeline on `Mascot` (it has a swap squash) rather than hard-cutting the image. Time a pose change to the word it reacts to.
- **Characters are big.** In a medium shot, Danish should be large in the frame. A small mascot is only for wide establishing moments.
- **Hits land on beats.** Put pops and SFX on the music pulse or the spoken word, never at random.

## 4. Transitions at every seam
- No video starts on a hard frame or just stops. Every pair of shots gets a transition that **belongs to the story**: a whip with a smear, a match cut (the same shape across the cut), a cut on action, or a camera move that carries through. Don't default to the same one every time.
- A plain cut is fine only when it is on action or a deliberate smash cut.
- Props arrive and leave **on arcs**; they never just pop into existence (a scale-in with overshoot is fine).

## 5. One piece
- **One world:** a single palette and setting per video, with a **colour arc** across it (e.g. cool → warm as the answer is revealed).
- **Rhyme the ending with the opening:** the same place, pose or motif, changed. It makes the video feel whole.
- **Link scenes:** keep screen direction consistent and carry props and characters across cuts.

## 6. Motion principles (code moves look mechanical by default)
- **Anticipation:** make a small opposite move before a big one (a dip before a pop, a lean back before a point).
- **Squash and stretch** on impacts and fast moves, keeping volume.
- **Ease everything.** No linear `interpolate` on its own: use `spring()` or `Easing`. Heavy things are slow to start and stop; light things snap and bounce.
- **Arcs:** thrown or flying props travel on curves, not straight lines.
- **Overlap and follow-through:** don't move every part at once. The lead element moves first; labels, glows and shadows trail behind and settle last (offset by 2–4 frames).
- **Avoid twinning:** stagger cards, icons and particles. Never animate them all in sync or mirrored; offset their delays and seeds.
- **Exaggerate.** On a phone screen, subtle reads as nothing, so push poses, scale pops and leans further.
- **Show the thought:** before a reveal, Danish notices (curious), thinks, and then acts (pointing/presenting).
- **Secondary action** (a sparkle, a bob, a glow pulse) supports the main action and never competes with it.

## 7. QA additions to the contact sheet
On top of the checks in `CLAUDE.md`:
- **Frame strips for key moments:** render *every* frame of a pop, pose swap or transition (about 0.5 s) and look for snaps, linear moves and parts moving together.
- **Read check:** read the contact sheet like a viewer. At each frame, ask where the eye is and whether the viewer understands it yet. A read that gets only a few frames will be missed.
- **Contacts:** a held prop touches Danish's hand, and the shadow sits under the feet.
- **Text check:** does any card or label just repeat what the picture shows? If so, cut it or make the picture do the work.

## Common failures
- the mascot standing still while nothing happens
- everything at one speed, with events stacked and no holds
- a moment that is over before it is understood
- a hard snap between poses
- linear, all-at-once or mirrored motion
- timid poses that barely read
- hard cuts everywhere, or a video that just starts and stops
- every shot a different world with nothing linking them
- a label that repeats the picture
