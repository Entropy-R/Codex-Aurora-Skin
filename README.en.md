# Codex Aurora Skin

English | [简体中文](./README.md)

Codex Aurora Skin is an unofficial theme manager for the Codex workspace in the
ChatGPT desktop app on Windows, macOS, and Linux. It injects background styling
and optional visual effects through a loopback-only CDP session. It does not modify the Codex application,
account data, model configuration, plugins, or tasks.

> This project is not affiliated with, sponsored by, or endorsed by OpenAI.

[![Codex Aurora Skin with a snowy background](./docs/images/screenshot-windows-snow-public.png)](https://github.com/Entropy-R/Codex-Aurora-Skin/releases/download/demo-videos/Aurora-Skin-Preview.mp4)

[▶ 30-second preview](https://github.com/Entropy-R/Codex-Aurora-Skin/releases/download/demo-videos/Aurora-Skin-Preview.mp4) · [90-second demo](https://github.com/Entropy-R/Codex-Aurora-Skin/releases/download/demo-videos/Aurora-Skin-V3.mp4)

## Visual effects

Add frosted sidebars, translucent menus, conversation rings, and gradient replies.
Cursors, trails, and particles can follow your typing or the assistant’s response.
Switching wallpapers keeps your effects settings.

![Codex Aurora Skin theme manager](./docs/images/screenshot-theme-manager.png)

> The videos show the Windows version with simulated conversations.
> Some effects are unavailable in v1.0.4. The example wallpapers are not bundled.

## Downloads and installation

Download the public package for your platform from
[GitHub Releases](https://github.com/Entropy-R/Codex-Aurora-Skin/releases):

- Windows: `CodexAuroraSkin-Setup-v*.exe`
- macOS: `CodexAuroraSkin-v*.dmg`
- Linux preview: `CodexAuroraSkin-v*-linux.tar.gz`, `.deb`, or `.rpm`
- Checksums: `SHA256SUMS.txt`

Download the [Linux v1.0.2 preview](https://github.com/Entropy-R/Codex-Aurora-Skin/releases/tag/linux-v1.0.2)
or [install from source](#first-use-on-linux). Testing on some distributions and ARM64 hardware is still pending.

The installers do not use commercial code signing. The macOS app has an ad-hoc
signature and is not notarized by Apple. The manager starts manually and does
not create a login item or check for updates online.

### First use on macOS

1. Open the downloaded DMG and drag **Codex Aurora Skin** to **Applications**.
2. Try to launch it once. If macOS blocks it, verify its SHA-256 against the
   release, then use **Open Anyway** in System Settings > Privacy & Security.
3. Launch the app again to open the local theme manager in your browser.
4. Choose a theme and apply it. Approve the Codex restart when prompted.
5. Use **Restore official appearance** in the manager to end the themed session.

See the [macOS installation guide](./docs/install-macos.md) and
[Apple's official safety guidance](https://support.apple.com/en-us/102445).

### First use on Linux

The Linux version themes the Codex workspace in the official ChatGPT Linux
desktop app. Install the official `chatgpt` package through your system package
manager first, then run:

```bash
git clone https://github.com/Entropy-R/Codex-Aurora-Skin.git
cd Codex-Aurora-Skin
./linux/scripts/install-aurora-skin-linux.sh
```

The installer writes only to the current user's XDG data directories. It does
not modify ChatGPT installation files or create a login item or systemd
service. The manager opens automatically after installation. To launch it
again, use the **Codex Aurora Skin** application menu entry or run:

```bash
~/.local/bin/codex-aurora-skin
```

Use **Import image** (导入图片) in the manager to import a PNG, JPEG, or WebP image. Select
a theme, apply it, and approve the ChatGPT restart when prompted. User themes
are stored in `~/.local/share/codex-aurora-skin/state/themes` by default. Each
subdirectory is a complete theme pack containing `theme.json`, a background,
and a thumbnail; copying only a raw image into that directory is not supported.

Use **Restore official appearance** in the manager to end the themed session,
or run:

```bash
~/.local/bin/codex-aurora-skin-restore --restart-chatgpt
```

See the [Linux installation guide](./docs/install-linux.md) and
[Linux README](./linux/README.md) for supported distributions, source install
options, TAR/DEB/RPM builds, and diagnostics.

## Theme manager

The local Simplified Chinese manager provides:

- separate built-in and user theme libraries;
- independent light/dark brightness, background dimming, and surface-strength controls;
- local PNG, JPEG, and WebP imports with browser-generated thumbnails;
- apply, rename, and delete operations for user themes;
- explicit confirmation before restarting Codex for a CDP session;
- complete restoration of the official appearance.

The offline catalog contains the original Red & White Abstract preset.
Built-in themes are read-only. User themes and overrides remain in the
platform state directory across upgrades and default uninstall.

Brightness ranges from `0.35` to `1.20`. In dark mode, background dimming ranges
from `0` to `0.70` and surface strength from `0.20` to `1.00`; light mode uses
safe minimums of `0.32` and `0.60` respectively for text contrast. Image controls affect
only the background layer, while surface strength changes panel and code-block
translucency without filtering text or icons. Themes always use `appearance: auto` and
follow the official Codex light/dark appearance.

Under **Visual effects** (视觉效果), adjust popup blur and reply gradient intensity independently.

Turning off wallpaper hides the image while retaining its settings. The effects
reset and the background reset are separate controls. Reduced-motion mode keeps
the cursor and ring static.

## Security boundary

- The manager binds only to `127.0.0.1` on an ephemeral port.
- Each launch creates a random 256-bit token and validates Host, Origin, and
  Bearer authentication.
- Strict CSP and `Referrer-Policy: no-referrer` are enabled.
- Imports are limited to 16 MB, 16384px per side, and 50 megapixels.
- Theme and override updates use staging and atomic replacement.
- The manager exits after 120 seconds without an authenticated client; the
  independent injector keeps the current theme active.
- Restore stops the injector, closes the CDP session, and relaunches Codex
  normally.

See the [Windows](./docs/install-windows.md),
[macOS](./docs/install-macos.md), and
[Linux](./docs/install-linux.md) installation guides.

## Development

[Roadmap](./docs/ROADMAP.md) · [Development workflow](./docs/DEVELOPMENT_WORKFLOW.md)
