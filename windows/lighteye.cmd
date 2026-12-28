@echo off
rem Double-click to switch between light and dark, or run: lighteye [toggle^|light^|dark^|watch^|install]
setlocal
rem PowerShell 7 leaves its own module path behind, which Windows PowerShell cannot load.
set "PSModulePath="
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0lighteye-switch.ps1" %*
