# LightEye: switches Windows between light and dark mode, and keeps the app themes in step.
# Windows Terminal, VS Code and Zed follow Windows by themselves once their settings name both themes (see the README).
# ~/.lighteye.json says which dark theme they and Claude Code use.
param([ValidateSet('toggle', 'light', 'dark', 'watch', 'install')] [string]$Action = 'toggle')

$ErrorActionPreference = 'Stop'
$configPath = "$env:USERPROFILE\.lighteye.json"
$modeKey = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize'

Add-Type -Namespace LightEye -Name Native -MemberDefinition @'
[DllImport("user32.dll", CharSet = CharSet.Unicode)]
public static extern IntPtr SendMessageTimeout(IntPtr window, uint message, IntPtr wParam, string lParam, uint flags, uint timeout, out IntPtr result);
[DllImport("advapi32.dll")]
public static extern int RegNotifyChangeKeyValue(Microsoft.Win32.SafeHandles.SafeRegistryHandle key, bool subtree, int filter, IntPtr handle, bool async);
'@

function Test-LightMode {
    # Windows is in light mode when the value is missing.
    (Get-ItemProperty $modeKey).AppsUseLightTheme -ne 0
}

function Send-SettingChange([string]$Area) {
    $result = [IntPtr]::Zero
    # 0xFFFF: every window, 0x1A: WM_SETTINGCHANGE, 2: skip windows that hang, 50: ms to wait for each one.
    [void][LightEye.Native]::SendMessageTimeout([IntPtr]0xFFFF, 0x1A, [IntPtr]::Zero, $Area, 2, 50, [ref]$result)
}

function Get-DarkTheme {
    if (-not (Test-Path $configPath)) { return 'LightEye Dark' }
    $name = ([IO.File]::ReadAllText($configPath) | ConvertFrom-Json).dark
    if ($name -notin 'LightEye Dark', 'LightEye Dark Soft') {
        throw "$configPath`: `"dark`" must be `"LightEye Dark`" or `"LightEye Dark Soft`", not `"$name`""
    }
    $name
}

function Set-FileText([string]$Path, [string]$Text) {
    if (-not (Test-Path $Path) -or [IO.File]::ReadAllText($Path) -cne $Text) {
        [void](New-Item -ItemType Directory -Force (Split-Path $Path))
        [IO.File]::WriteAllText($Path, $Text)
    }
}

function Sync-Themes {
    # The command and the listener both get here when the mode changes.
    $lock = New-Object Threading.Mutex($false, 'LightEyeThemes')
    [void]$lock.WaitOne()
    try {
        $dark = Get-DarkTheme

        # Claude Code has one theme setting for both modes, but reloads a theme file when it changes.
        $source = if (Test-LightMode) { 'lighteye' } else { $dark.ToLower() -replace ' ', '-' }
        $theme = [IO.File]::ReadAllText("$PSScriptRoot\..\claude-code\$source.json") -replace '"name": "[^"]*"', '"name": "LightEye Auto"'
        Set-FileText "$env:USERPROFILE\.claude\themes\lighteye-auto.json" $theme

        # The other apps name their dark theme in their settings. Only a LightEye name is replaced, so the rest of the
        # file, comments included, stays as it is. In Windows Terminal both dark themes share one window theme.
        $settings = @{
            "$env:APPDATA\Code\User\settings.json"                                           = '"workbench\.preferredDarkColorTheme"\s*:\s*'
            "$env:APPDATA\Zed\settings.json"                                                 = '"theme"\s*:\s*\{[^{}]*"dark"\s*:\s*'
            "$env:LOCALAPPDATA\Packages\Microsoft.WindowsTerminal*\LocalState\settings.json" = '"colorScheme"\s*:\s*\{[^{}]*"dark"\s*:\s*'
        }
        foreach ($entry in $settings.GetEnumerator()) {
            foreach ($file in Get-Item $entry.Key -ErrorAction Ignore) {
                $text = [IO.File]::ReadAllText($file.FullName)
                Set-FileText $file.FullName ($text -replace "(?<=$($entry.Value))`"LightEye Dark( Soft)?`"", "`"$dark`"")
            }
        }
    } finally {
        $lock.ReleaseMutex()
    }
}

switch ($Action) {
    'watch' {
        $key = [Microsoft.Win32.Registry]::CurrentUser.OpenSubKey($modeKey.Substring(6))
        while ($true) {
            try { Sync-Themes } catch { Write-Warning $_ }
            # Sleeps until a value under the key is written (4: REG_NOTIFY_CHANGE_LAST_SET).
            $code = [LightEye.Native]::RegNotifyChangeKeyValue($key.Handle, $false, 4, [IntPtr]::Zero, $false)
            if ($code -ne 0) { throw "RegNotifyChangeKeyValue failed with code $code" }
        }
    }
    'install' {
        # Read unexpanded, so entries such as %USERPROFILE%\bin stay as they are.
        $environment = [Microsoft.Win32.Registry]::CurrentUser.OpenSubKey('Environment', $true)
        $path = [string]$environment.GetValue('Path', '', 'DoNotExpandEnvironmentNames')
        if ($path -split ';' -notcontains $PSScriptRoot) {
            $environment.SetValue('Path', ($path.TrimEnd(';') + ";$PSScriptRoot").TrimStart(';'), 'ExpandString')
            Send-SettingChange 'Environment'
        }
        # conhost --headless: no window at sign-in.
        $watch = "conhost.exe --headless powershell.exe -NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`" watch"
        Set-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' LightEye $watch
        if (-not (Test-Path $configPath)) { Set-FileText $configPath "{`r`n  `"dark`": `"LightEye Dark`"`r`n}`r`n" }
        Sync-Themes
        'Installed. Open a new terminal to use the lighteye command. The listener starts at the next sign-in.'
    }
    default {
        $light = if ($Action -eq 'toggle') { -not (Test-LightMode) } else { $Action -eq 'light' }
        Set-ItemProperty $modeKey AppsUseLightTheme ([int]$light) -Type DWord
        Set-ItemProperty $modeKey SystemUsesLightTheme ([int]$light) -Type DWord
        # A mistake in the config file must not stop the switch halfway.
        try { Sync-Themes } catch { Write-Warning $_ }
        Send-SettingChange 'ImmersiveColorSet'
    }
}
