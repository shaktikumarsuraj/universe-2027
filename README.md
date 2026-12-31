# A Little Universe for You – 2027

An interactive eight-screen New Year 2027 surprise website built on top of your existing multi-page project while preserving your original `poetry-voice.m4a` audio untouched.

## Run in VS Code
1. Extract `A_Little_Universe_For_You_2027_CINEMATIC.zip`.
2. Open the `A_Little_Universe_For_You_2027_CINEMATIC` folder in **VS Code**.
3. Install the **Live Server** extension (Ritwick Dey) if you do not already have it.
4. Right-click `index.html` and select **Open with Live Server**.

## Where to Place the Friends' Video
- Put your combined video at: `assets/friends-messages.mp4`
- Autoplay is **OFF** and `preload="none"` is set so the video is lazy-loaded only when visiting Screen 8 (`friends.html`).
- If the file is not present yet, a documented placeholder appears with a local **Choose local video to preview** button.

## Audio Synchronization Configuration
- Original audio file: `assets/poetry-voice.m4a` (48.28s, copied without re-encoding).
- Line timings live in `app.js` inside `POEM_TIMINGS` (array of `{ start, end, text }` objects in seconds).
- **Honest limitation:** Offline forced-alignment / acoustic onset detection was not available in this environment, so the timestamps are ASR-informed estimates rather than frame-accurate speech boundaries. Adjust any `start` / `end` value in `POEM_TIMINGS` and click **Re-sync** or reload.

## Eight Screens
1. `index.html` — Opening Envelope
2. `welcome.html` — Welcome to 2027
3. `wishes.html` — Six Wishes (3D kinetic cards)
4. `months.html` — Twelve Months (seasonal identities)
5. `timeline.html` — Our Little Timeline
6. `poem.html` — Poetry (synchronized Hindi text)
7. `letter.html` — Final Letter
8. `friends.html` — Friends' Video
