# LightEye: command-line colors by terminal palette number, so they follow the LightEye and LightEye Dark schemes.
# The defaults draw paths, numbers and types in white, which is almost invisible on a light background.
if (Get-Module PSReadLine) {
    Set-PSReadLineOption -Colors @{
        Default                = "`e[39m"
        ContinuationPrompt     = "`e[90m"
        Command                = "`e[34m"
        Keyword                = "`e[95m"
        Variable               = "`e[35m"
        String                 = "`e[36m"
        Number                 = "`e[33m"
        Type                   = "`e[33m"
        Member                 = "`e[39m"
        Parameter              = "`e[90m"
        Operator               = "`e[90m"
        Comment                = "`e[3;32m"
        InlinePrediction       = "`e[3;90m"
        ListPredictionSelected = "`e[7m"
        ListPredictionTooltip  = "`e[3;90m"
    }
}
$PSStyle.FileInfo.Directory = "`e[34;1m"
