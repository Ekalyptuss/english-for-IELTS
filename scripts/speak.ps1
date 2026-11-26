$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$request = [Console]::In.ReadToEnd() | ConvertFrom-Json
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$stream = New-Object System.IO.MemoryStream
try {
    $english = $synth.GetInstalledVoices() | Where-Object {
        $_.Enabled -and $_.VoiceInfo.Culture.Name -like 'en-*'
    } | Select-Object -First 1
    if ($null -eq $english) { throw 'No local English voice installed in Windows.' }
    $synth.SelectVoice($english.VoiceInfo.Name)
    $synth.Rate = -1
    $synth.SetOutputToWaveStream($stream)
    $synth.Speak([string]$request.text)
    $synth.SetOutputToNull()
    $bytes = $stream.ToArray()
    $output = [Console]::OpenStandardOutput()
    $output.Write($bytes, 0, $bytes.Length)
    $output.Flush()
} finally {
    $synth.Dispose()
    $stream.Dispose()
}
