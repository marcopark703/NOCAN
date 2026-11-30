# NOCAN Sound Sources

This file tracks candidate recordings for future bundled soundscape presets.

## Brown noise
- [Soft Brown Noise — Cosmic-Scapes (Pixabay)](https://pixabay.com/sound-effects/film-special-effects-soft-brown-noise-299934/)
- Pixabay page states that the MP3 is free to use under the Pixabay Content License.

## Beach Bonfire
- [Campfire by the Sea — DRAGON-STUDIO (Pixabay)](https://pixabay.com/sound-effects/campfire-by-the-sea-467490/)
- Pixabay page states that the MP3 is free to use under the Pixabay Content License. Creator states commercial and personal use are allowed.

## Nature ambience candidates
- [SoundDino Beach library](https://sounddino.com/en/effects/beach/)
- [SoundDino Bonfire library](https://sounddino.com/en/effects/bonfire/)
- [SoundDino Waterfall library](https://sounddino.com/en/effects/waterfall/)
- [SoundDino Rain library](https://sounddino.com/en/effects/rain/)
- The library pages describe their clips as free, royalty-free MP3s with no attribution. Check the individual clip terms and download files before bundling.

## Current implementation status
- Deep Brown, Soft Pink and the other initial presets are currently synthesized locally with the Web Audio API. They are playable without downloading external audio files.
- The linked field recordings are candidate assets only; they are not yet bundled into the app.
- Mood presets currently use filtered-noise sound textures, not the linked natural recordings.
- Before shipping a recording, download it, check its individual licence, normalize loudness, trim/loop-test it, and keep the original attribution/licence note in this repository.
