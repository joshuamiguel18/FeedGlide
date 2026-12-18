# FeedGlide for Facebook

FeedGlide 1.6.0 is a desktop browser extension for timed reading sessions on Facebook. It scrolls the feed and can switch between Home and Reels. You choose whether to react or post a comment.

## Install

1. Download the repository using **Code → Download ZIP** and extract it.
2. Open `chrome://extensions` or `edge://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the **FeedGlide** folder containing `manifest.json`.
4. Open Facebook Home, click the extension, choose 10, 20, 30 or 60 minutes and start reading.

Open **Start Here.html** locally for the illustrated guide. There is no build step.

## Session controls

- **Pause** freezes the timer. **Resume** continues the session. Closing the panel ends it.
- FeedGlide schedules a Reels visit after 60–135 seconds on Home. Each visit selects 3, 5, 10, 15 or 20 Reels with equal probability. The session timer takes priority.
- Each Reel has a 5–30 second playback target. Pausing or buffering stops the playback counter. Browser suspension can delay switching.
- An optional Like prompt requires your click. Comments stay in the draft panel until you copy and post them yourself.

## Permissions

FeedGlide uses `activeTab` and `scripting` to show controls and interact with the Facebook tab where you start it. It keeps the session duration and end time in browser session storage so the timer can survive navigation. It has no external backend.

This project is independent of Facebook. Site layout changes can affect navigation and button detection.
