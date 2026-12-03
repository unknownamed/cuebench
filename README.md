# Cuebench

Cuebench is a local WebVTT timing editor made for GenHacks 2026. It shows caption reading speed, intersecting time intervals and proposed end-time changes. Run a local HTTP server in this directory or open the GitHub Pages site.

## Review a file

1. Open a WebVTT file, paste its source, or use the original example.
2. Select an editorial target in characters per second. Duration includes every visible character and single spaces between words. Counts use Unicode code points and exclude cue tags.
3. Review an extension. The editor extends a fast cue only into known clear time and leaves at least 80 ms before the next cue. It leaves overlapping cues, start times and final cues alone.
4. Listen against the source recording, then export the revised WebVTT file. Notes, cue identifiers, settings and unedited text are retained. Non-VTT input and empty or reversed cues are rejected.

Caption timing is contextual. The tool has no audio analysis or speech recognition and cannot decide whether an extension still matches the speaker. The 80 ms separation and selectable reading-speed targets are editorial choices.

## Build and credits

This project began during the 2026 GenHacks submission window. The application uses HTML, CSS and native JavaScript with no network requests, model calls, analytics or build system. OpenAI Codex generated the original code, example text, visual layout and demo preparation for Daegyeom Hwang’s submission. All depicted captions are synthetic.
