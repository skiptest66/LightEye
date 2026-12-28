# LightEye

Two themes that are easy on the eyes and easy to read, with a clear color of their own for quotes, notes and comments:

- **LightEye**: dark ink on a soft paper background.
- **LightEye Dark**: the same two materials swapped, soft paper tones on an ink background. No pure white, no pure black.

| App | Status | Files |
| --- | --- | --- |
| Windows Terminal | ready | `windows-terminal/lighteye.json`, `windows-terminal/lighteye-dark.json` |
| Claude Code | ready | `claude-code/` |
| PowerShell 7 prompt | ready | `powershell/lighteye.ps1` |
| VS Code | ready | `vscode/` |
| Zed | ready | `zed/` |
| Light/dark switch for Windows | ready | `windows/` |

## Color rules

- Text colors are at least 4.5:1 against the background. Body text is 14:1 in LightEye and 11:1 in LightEye Dark. Only faint dividers, disabled text and Claude Code's `subtle` color go lower.
- Quotes, comments and notes never share the body text's color.
- Nothing relies on "dim" text: Windows Terminal draws it darker on a light background, so it looks like normal text.

## Why LightEye Dark looks the way it does

- **Text is not white and the background is not black.** White on black is 21:1. Google's [Material dark theme guide](https://codelabs.developers.google.com/codelabs/design-material-darktheme) uses dark gray instead of black, and warns that pure white text on a dark background "can harm legibility".
- **It is not washed out either.** The usual contrast ratio is [not reliable for dark mode](https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html), so body text is also checked with APCA: Lc 82, where 75 is the minimum for body text and 90 is preferred.
- **Colors are soft and about equally light.** The same Material guide notes that saturated colors seem to "vibrate" on dark surfaces. Only errors and unsafe code are more saturated, so they stand out.

Dark is a preference, not a cure for tired eyes: [the research](https://www.nngroup.com/articles/dark-mode/) finds that most people with normal vision read better in light mode. Dark suits a dim room, and some people with cloudy vision read better with it.

## Palette

### LightEye

| Role | Color | | Role | Color |
| --- | --- | --- | --- | --- |
| Background | `#F9F7F0` | | Text | `#22272E` |
| Red | `#AC0311` | | Bright red | `#CB0316` |
| Green (comments) | `#1C6D26` | | Bright green | `#1B7E2A` |
| Yellow | `#7E5403` | | Bright yellow | `#9A5B00` |
| Blue | `#174EBA` | | Bright blue | `#1A5CDF` |
| Purple | `#891E90` | | Bright purple | `#AB0FA5` |
| Cyan (quotes) | `#016770` | | Bright cyan | `#047781` |
| Gray | `#575E69` | | Accent | `#B8481F` |
| Selection | `#B9D3F5` | | Tab row | `#E6E0D2` |

### LightEye Dark

| Role | Color | | Role | Color |
| --- | --- | --- | --- | --- |
| Background | `#22272E` | | Text | `#E1DBCE` |
| Red | `#F29797` | | Bright red | `#FA7C77` |
| Green (comments) | `#93CF97` | | Bright green | `#99E39E` |
| Yellow | `#E0BB73` | | Bright yellow | `#F4CB75` |
| Blue | `#95BDF8` | | Bright blue | `#ACCDFA` |
| Purple | `#E3A2D9` | | Bright purple | `#F5B0EB` |
| Cyan (quotes) | `#77CED6` | | Bright cyan | `#85E3EB` |
| Gray | `#A5ACB8` | | Accent | `#F39A7B` |
| Selection | `#354A66` | | Tab row | `#181C21` |

## Install

### Windows Terminal

Open Settings, then "Open JSON file". Merge `windows-terminal/lighteye.json` or `windows-terminal/lighteye-dark.json` into it: each has the same shape as `settings.json`. Remove any `colorScheme` or `adjustIndistinguishableColors` set on a single profile, since it wins over the default.

`adjustIndistinguishableColors` is part of the theme: it keeps white text readable on the paper background.

### Claude Code

Copy `claude-code/lighteye.json` and `claude-code/lighteye-dark.json` to `~/.claude/themes/`, then pick **LightEye** or **LightEye Dark** in `/theme`. Code blocks in replies use the terminal's palette, so install the terminal theme too.

Claude Code themes have no color for quotes. The `lighteye-quotes` mod adds one, using the theme's `planMode` color. At the prompt of a terminal session:

```
/plugin install lighteye-quotes --marketplace skiptest66/LightEye
```

From a shell:

```
claude plugin install lighteye-quotes --marketplace skiptest66/LightEye
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with `skiptest66/LightEye`, then Add plugin. Quotes are recolored in the terminal only.

Inside a quote, bold and code marks show as plain text and links show as `label (url)`.

### PowerShell 7

Add the contents of `powershell/lighteye.ps1` to your `$PROFILE`. It works with both themes.

### VS Code

Build the extension and install it, then pick **LightEye** or **LightEye Dark** in "Preferences: Color Theme":

```
cd vscode
npx @vscode/vsce package
code --install-extension lighteye-theme-0.2.0.vsix
```

### Zed

Copy `zed/themes/lighteye.json` to Zed's themes folder (`%APPDATA%\Zed\themes` on Windows, `~/.config/zed/themes` on macOS and Linux), then pick **LightEye** or **LightEye Dark** in the theme selector. The file holds both.

For Rust, also merge `zed/rust-settings.json` into Zed's `settings.json`. It turns on semantic tokens for Rust, so anything mutable is underlined and unsafe code is bold red. A theme cannot turn that on by itself. Update both files together: the red comes from the theme.

Zed lets a theme color only the `>` mark of a Markdown quote, not its text.

## Switch light and dark with Windows

Set each app up once, after installing both themes:

- **Windows Terminal**, `settings.json`, with the `schemes` and `themes` entries of both files:

  ```json
  "profiles": { "defaults": { "colorScheme": { "light": "LightEye", "dark": "LightEye Dark" } } },
  "theme": { "light": "LightEye", "dark": "LightEye Dark" }
  ```

- **VS Code**, `settings.json`:

  ```json
  "window.autoDetectColorScheme": true,
  "workbench.preferredLightColorTheme": "LightEye",
  "workbench.preferredDarkColorTheme": "LightEye Dark"
  ```

- **Zed**, `settings.json`:

  ```json
  "theme": { "mode": "system", "light": "LightEye", "dark": "LightEye Dark" }
  ```

- **Claude Code**: run `windows\lighteye.cmd install`, then pick **LightEye Auto** in `/theme`. Claude Code cannot pair two themes, so the script swaps the contents of this one, and open sessions follow.

Then switch in any of these ways:

- Double-click `windows\lighteye.cmd`.
- Run `lighteye`, `lighteye light` or `lighteye dark` in a new terminal.
- Change the mode in Windows Settings, or with any other tool.

`install` adds the `windows` folder to your `PATH` and starts a small listener at sign-in, which keeps Claude Code in step when something else changes the mode. Run it again if you move this folder. To remove the listener:

```powershell
Remove-ItemProperty HKCU:\Software\Microsoft\Windows\CurrentVersion\Run LightEye
```

## License

[MIT](LICENSE)
