# LightEye

Three themes that are easy on the eyes and easy to read, with a clear color of their own for quotes, notes and comments:

- **LightEye**: dark ink on a soft paper background.
- **LightEye Dark**: the same two materials swapped, soft paper tones on an ink background. No pure white, no pure black.
- **LightEye Dark Soft**: LightEye Dark with slightly softer text.

To see them side by side, download this repo and open `docs/index.html` in a browser.

| App | Status | Files |
| --- | --- | --- |
| Windows Terminal | ready | `windows-terminal/` |
| Claude Code | ready | `claude-code/` |
| PowerShell 7 prompt | ready | `powershell/lighteye.ps1` |
| VS Code | ready | `vscode/` |
| Zed | ready | `zed/` |
| Konsole (KDE) | ready | `konsole/` |
| herdr desktop app | ready | `herdr/` |
| Light/dark switch for Windows | ready | `windows/` |

## Color rules

- Text colors are at least 4.5:1 against the background. Body text is 14:1 in LightEye, 11.6:1 in LightEye Dark and 10.9:1 in LightEye Dark Soft.
- Code keeps 4.5:1 on selections, search matches and diffs too. The bold red of `unsafe` code and errors keeps 4:1 there: any further and it would look like a string.
- What goes lower: faint dividers, disabled text, the white of the light terminal palette (made for backgrounds), the bright terminal colors on a selection, and in the light Claude Code theme `subtle` and the shimmer colors of moving text.
- `node tests/contrast.mjs` checks these rules, and GitHub runs it on every push.
- Quotes, comments and notes never share the body text's color.
- Nothing relies on "dim" text: Windows Terminal draws it darker on a light background, so it looks like normal text.

## Why LightEye Dark looks the way it does

- **Text is not white and the background is not black.** White on black is 21:1. Google's [Material dark theme guide](https://codelabs.developers.google.com/codelabs/design-material-darktheme) uses dark gray instead of black, and warns that pure white text on a dark background "can harm legibility". That is design advice, not a measured result.
- **It is not washed out either.** The usual contrast ratio is [not reliable for dark mode](https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html), so dark colors are also checked with APCA, a newer contrast model. Body text is Lc 86, or 82 in LightEye Dark Soft. APCA asks for at least 75 at 18px and prefers 90 at 14px, so both stop short of that on purpose, to stay soft. Code colors are Lc 60 or more, and `unsafe` is 54. APCA is not a standard: [WCAG 3](https://www.w3.org/TR/wcag-3.0/) has not chosen its contrast method yet.
- **Colors are muted and about equally light.** The Material guide notes that saturated colors seem to "vibrate" on dark surfaces. Errors and unsafe code are a little more saturated, so they stand out.

## Is it better for your eyes?

No study has tested LightEye. What we can measure is contrast, and that is what this page reports.

Dark is a preference, not a cure for tired eyes. Many people like it at night, but [a review of the research](https://www.nngroup.com/articles/dark-mode/) finds that most people with normal vision read better in light mode, even at night and most of all with small text. Some people with cloudy vision read better in dark.

Other things may well matter more than the theme: text of 14px or larger, a screen about as bright as the room, and regular breaks.

## Palette

### LightEye

| Role | Color | | Role | Color |
| --- | --- | --- | --- | --- |
| Background | `#F9F7F0` | | Text | `#22272E` |
| Red | `#AC0311` | | Bright red | `#CB0316` |
| Green (comments) | `#1C6D26` | | Bright green | `#1B7E2A` |
| Yellow | `#7E5403` | | Bright yellow | `#9A5B00` |
| Blue | `#174EBA` | | Bright blue | `#1A5CDF` |
| Purple | `#891E90` | | Bright purple | `#A30E9E` |
| Cyan (quotes) | `#016770` | | Bright cyan | `#047781` |
| Gray | `#575E69` | | Accent | `#B8481F` |
| Selection | `#C6DBF7` | | Tab row | `#E6E0D2` |

### LightEye Dark

| Role | Color | | Role | Color |
| --- | --- | --- | --- | --- |
| Background | `#22272E` | | Text | `#E8E2D5` |
| Red | `#F29797` | | Bright red | `#FF8A84` |
| Green (comments) | `#93CF97` | | Bright green | `#99E39E` |
| Yellow | `#E0BB73` | | Bright yellow | `#F4CB75` |
| Blue | `#95BDF8` | | Bright blue | `#ACCDFA` |
| Purple | `#E3A2D9` | | Bright purple | `#F5B0EB` |
| Cyan (quotes) | `#77CED6` | | Bright cyan | `#85E3EB` |
| Gray | `#B7BDC7` | | Accent | `#F39A7B` |
| Selection | `#30435C` | | Tab row | `#181C21` |

### LightEye Dark Soft

The same as LightEye Dark, except for the text: `#E1DBCE`.

## Install

### Windows Terminal

Open Settings, then "Open JSON file". Merge a file from `windows-terminal/` into it: each has the same shape as `settings.json`. Remove any `colorScheme` or `adjustIndistinguishableColors` set on a single profile, since it wins over the default.

`adjustIndistinguishableColors` is part of the theme: it keeps white text readable on the paper background.

### Claude Code

Copy the `.json` files from `claude-code/` to `~/.claude/themes/`, then pick a LightEye theme in `/theme`. Code blocks in replies use the terminal's palette, so install the terminal theme too.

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

Add the contents of `powershell/lighteye.ps1` to your `$PROFILE`. It works with all three themes.

### VS Code

Build the extension and install it, then pick a LightEye theme in "Preferences: Color Theme":

```
cd vscode
npx @vscode/vsce package
code --install-extension lighteye-theme-0.3.0.vsix
```

### Zed

Copy `zed/themes/lighteye.json` to Zed's themes folder (`%APPDATA%\Zed\themes` on Windows, `~/.config/zed/themes` on macOS and Linux), then pick a LightEye theme in the theme selector. The file holds all three.

For Rust, also merge `zed/rust-settings.json` into Zed's `settings.json`. It turns on semantic tokens for Rust, so anything mutable is underlined and unsafe code is bold red. A theme cannot turn that on by itself. Update both files together: the red comes from the theme.

Zed lets a theme color only the `>` mark of a Markdown quote, not its text.

### Konsole

```
mkdir -p ~/.local/share/konsole
cp konsole/* ~/.local/share/konsole/
```

Open a new Konsole window, then pick a LightEye profile as the default in Settings > Manage Profiles. The profile also sets the cursor color, which a color scheme cannot. To keep a profile of your own, pick only the color scheme in its Appearance page.

Konsole does not follow the light or dark mode of the desktop: change the profile by hand. It draws selected text with the text and background colors swapped, so the selection color of the palette is not used. Dim text is the palette's gray.

### herdr

For the herdr desktop app (`herdr-app`):

```
mkdir -p ~/.config/herdr-app/themes
cp herdr/*.json ~/.config/herdr-app/themes/
```

Then add this to `~/.config/herdr-app/settings.json`, and herdr follows the light or dark mode of the desktop:

```json
"theme": { "light": "lighteye", "dark": "lighteye-dark" }
```

For LightEye Dark Soft, use `lighteye-dark-soft`. A theme picked inside herdr wins over this setting.

## Switch light and dark with Windows

Set each app up once, after installing the themes:

- **Windows Terminal**, `settings.json`, with the `schemes` entries of all three files and the `themes` entries of the light and dark ones:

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

### Choose the dark theme

`install` creates `.lighteye.json` in your user folder (`%USERPROFILE%`). It says which theme all four apps use when Windows turns dark, `LightEye Dark` or `LightEye Dark Soft`:

```json
{
  "dark": "LightEye Dark Soft"
}
```

It is read each time the mode changes. To use it right away, run `lighteye dark`. The script only replaces the name of a LightEye dark theme in the settings above, so an app set to another theme keeps it.

### What `install` does

`install` adds the `windows` folder to your `PATH` and starts a small listener at sign-in, which keeps the themes in step when something else changes the mode. Run it again if you move this folder. To remove the listener:

```powershell
Remove-ItemProperty HKCU:\Software\Microsoft\Windows\CurrentVersion\Run LightEye
```

## License

[MIT](LICENSE)
