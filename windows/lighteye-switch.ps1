# LightEye: switches Windows between light and dark mode, and keeps the Claude Code theme in step.
# Windows Terminal, VS Code and Zed follow Windows by themselves once their settings name both themes (see the README).
param([ValidateSet('toggle', 'light', 'dark', 'watch', 'install')] [string]$Action = 'toggle')

$ErrorActionPreference = 'Stop'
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

# Claude Code has one theme setting for both modes, but reloads a theme file when it changes.
function Sync-ClaudeTheme {
    $target = "$HOME\.claude\themes\lighteye-auto.json"
    # The command and the listener both get here when the mode changes.
    $lock = New-Object Threading.Mutex($false, 'LightEyeClaudeTheme')
    [void]$lock.WaitOne()
    try {
        # Set LIGHTEYE_DARK to lighteye-dark-soft to use that theme in dark mode.
        $dark = [Environment]::GetEnvironmentVariable('LIGHTEYE_DARK', 'User')
        $source = if (Test-LightMode) { 'lighteye.json' } elseif ($dark) { "$dark.json" } else { 'lighteye-dark.json' }
        $theme = [IO.File]::ReadAllText("$PSScriptRoot\..\claude-code\$source") -replace '"name": "[^"]*"', '"name": "LightEye Auto"'
        if (-not (Test-Path $target) -or [IO.File]::ReadAllText($target) -ne $theme) {
            [void](New-Item -ItemType Directory -Force (Split-Path $target))
            [IO.File]::WriteAllText($target, $theme)
        }
    } finally {
        $lock.ReleaseMutex()
    }
}

switch ($Action) {
    'watch' {
        $key = [Microsoft.Win32.Registry]::CurrentUser.OpenSubKey($modeKey.Substring(6))
        while ($true) {
            try { Sync-ClaudeTheme } catch { Write-Warning $_ }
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
        Sync-ClaudeTheme
        'Installed. Open a new terminal to use the lighteye command. The listener starts at the next sign-in.'
    }
    default {
        $light = if ($Action -eq 'toggle') { -not (Test-LightMode) } else { $Action -eq 'light' }
        Set-ItemProperty $modeKey AppsUseLightTheme ([int]$light) -Type DWord
        Set-ItemProperty $modeKey SystemUsesLightTheme ([int]$light) -Type DWord
        Sync-ClaudeTheme
        Send-SettingChange 'ImmersiveColorSet'
    }
}
