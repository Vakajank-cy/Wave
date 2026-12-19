# ≋ Wave

**A free, simple music player that runs in your browser.** No account, no ads, no uploads: your songs stay on your device. In English, Lithuanian and Russian (switch with EN / LT / RU).


## Download

**[⬇ Download Wave.html](../../releases/latest/download/Wave.html)** — open it in any browser (Windows, Mac, Linux or phone). Nothing to install.

### Apps for every device

On the [latest release](../../releases/latest) you can also download a real app:

| Device | File |
|---|---|
| Windows | `Wave-Setup-x.y.z.exe` (installer) or `Wave-x.y.z-portable.exe` |
| Mac | `Wave-x.y.z-mac-arm64.dmg` (Apple chip) or `-mac-x64.dmg` (Intel) |
| Linux | `Wave-x.y.z-linux-x64.AppImage` or `.deb` |
| Android | `Wave.apk` |
| iPhone | `Wave.ipa` (install with AltStore or Sideloadly) |

## Features

- Add songs from your computer or phone (MP3, M4A/AAC, WAV, FLAC, OGG, Opus, WebM).
- Your playlist is **saved in the browser** (IndexedDB), so songs are still there after you reload the page.
- Play / pause, next and previous track, auto-play of the next song.
- Remove songs from the list.
- Works with **lock-screen and headphone buttons** (Media Session API).
- Nothing is sent to a server — files never leave your device.

## How to use

1. Open `index.html` in a browser (or host the folder on GitHub Pages / any static host).
2. Click **+ Add your music** and choose audio files.
3. Press **▶ Play** on any song.

No build step and no dependencies: just `index.html`, `style.css` and `app.js`.

## Notes

- In private / incognito mode the browser may not allow saving, so the list is cleared when you close the tab.
- Which formats play depends on the browser (FLAC and Opus work in most modern browsers).

## License

[MIT](LICENSE)

## Updates

Wave checks once a day whether a newer version is out and shows a small bar at the bottom with a download link.

To build `Wave.html` yourself: `python3 tools/build.py v1.1.0`.
