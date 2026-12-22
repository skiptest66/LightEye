# LightEye: command-line colors by terminal palette number, so they follow the LightEye scheme.
# The defaults draw numbers and types in white, for a dark background.
if (Get-Module PSReadLine) {
    Set-PSReadLineOption -Colors @{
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
        ListPredictionSelected = "`e[48;2;213;225;243m"
    }
}
$PSStyle.FileInfo.Directory = "`e[34;1m"
