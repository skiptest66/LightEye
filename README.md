# LightEye

A light theme that is easy on the eyes and easy to read: dark ink on a soft paper background, and a clear color of their own for quotes, notes and comments.

| App | Status | Files |
| --- | --- | --- |
| Windows Terminal | ready | `windows-terminal/lighteye.json` |
| Claude Code | ready | `claude-code/` |
| PowerShell 7 prompt | ready | `powershell/lighteye.ps1` |
| VS Code | ready | `vscode/` |
| Zed | ready | `zed/` |

## Color rules

- Text colors are at least 4.5:1 against the paper background. Body text on paper is 14:1. Only faint dividers go lower.
- Quotes, comments and notes never share the body text's color.
- Nothing relies on "dim" text: Windows Terminal draws it darker on a light background, so it looks like normal text.

## Palette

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

## Install

### Windows Terminal

Open Settings, then "Open JSON file". Merge `windows-terminal/lighteye.json` into it: it has the same shape as `settings.json`. Remove any `colorScheme` set on a single profile, since it wins over the default.

`adjustIndistinguishableColors` is part of the theme: it keeps white text readable on the paper background.

### Claude Code

Copy `claude-code/lighteye.json` to `~/.claude/themes/`, then pick **LightEye** in `/theme`. Code blocks in replies use the terminal's palette, so install the terminal theme too.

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

Add the contents of `powershell/lighteye.ps1` to your `$PROFILE`.

### VS Code

Build the extension and install it, then pick **LightEye** in "Preferences: Color Theme":

```
cd vscode
npx @vscode/vsce package
code --install-extension lighteye-theme-0.1.1.vsix
```

### Zed

Copy `zed/themes/lighteye.json` to Zed's themes folder (`%APPDATA%\Zed\themes` on Windows, `~/.config/zed/themes` on macOS and Linux), then pick **LightEye** in the theme selector.

For Rust, also merge `zed/rust-settings.json` into Zed's `settings.json`. It turns on semantic tokens for Rust, so anything mutable is underlined and unsafe code is bold red. A theme cannot turn that on by itself.

Zed lets a theme color only the `>` mark of a Markdown quote, not its text.

## License

[MIT](LICENSE)
