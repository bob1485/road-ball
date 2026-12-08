# Road Ball – tag skærmbilleder af spillet på mobil (390x844) og desktop (1280x800)
# Brug:  powershell -ExecutionPolicy Bypass -File .claude\skills\road-ball\scripts\screenshot.ps1 [-Out <mappe>] [-States menu,fullmenu,play,dead,finish,jungle,ice,candy,desert,sea,avatar,style,music,scores,shop]
#
# Spillet åbnes i en skjult Edge. Introen springes over automatisk, og ?state bestemmer,
# hvad der vises: menu, play (et spil i gang), eller et af menupanelerne.
# Mobil tages i en <iframe> på 390 px, fordi Edge ikke kan gøre selve vinduet så smalt.
# Bemærk: (pointer: coarse) bliver IKKE efterlignet – touch-knapperne ◀ ▶ ses derfor ikke her.
param(
  [string]$Out = (Join-Path $env:TEMP 'roadball-shots'),
  [string[]]$States = @('menu', 'play')
)

$States = $States -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ }
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..\..')).Path
$edge = @("C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", "C:\Program Files\Microsoft\Edge\Application\msedge.exe") |
  Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { throw 'Microsoft Edge blev ikke fundet' }
New-Item -ItemType Directory -Force $Out | Out-Null
$profile = Join-Path $Out 'edge-profile'

$src = [IO.File]::ReadAllText("$root\index.html", [Text.Encoding]::UTF8)
$inject = @'
<script>
window.addEventListener('load', () => {
  const state = location.search.slice(1);
  setTimeout(() => document.getElementById('intro')?.click(), 300);
  setTimeout(() => document.getElementById('intro')?.click(), 600);
  const panelButtons = { avatar: 'btnAvatar', style: 'btnStyle', music: 'btnMusic', scores: 'fameScores', fame: 'mapFame', shop: 'mapShop', danger: 'btnDanger', fullmenu: 'mapMenu' };
  if (panelButtons[state]) setTimeout(() => document.getElementById(panelButtons[state]).click(), 1500);
  if (state === 'play' || state === 'dead' || state === 'finish' || state === 'jungle' || state === 'ice' || state === 'candy' || state === 'desert' || state === 'sea' || state === 'spooky' || state === 'circus' || state === 'psych') setTimeout(() => document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true })), 1500);
  // 'dead': vis dødsskærmen (gameOver gøres tilgængelig for testen nedenfor)
  if (state === 'dead') setTimeout(() => window.__gameOver('Bang! You hit a car', 'crash'), 2000);
  // 'finish': magien ved målstregen (billedet tages midt i animationen)
  if (state === 'finish') setTimeout(() => window.__levelMagic(), 3600);
  window.addEventListener('error', e => console.error('PAGE ERROR: ' + e.message));
});
</script>
</body>
'@
# Vælg bane, før spillet læser localStorage: state 'jungle' låser junglen op og starter der
$head = @'
<head>
<script>
  // Testkopien må ALDRIG sende scores/avatarer til den rigtige online-liste: alle Supabase-kald får et tomt svar
  const realFetch = window.fetch.bind(window);
  window.fetch = (u, o) => String(u).includes('/rest/v1/') ? Promise.resolve(new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } })) : realFetch(u, o);
  const st = location.search.slice(1);
  if (st === 'jungle') { localStorage.setItem('roadball-jungle', '1'); localStorage.setItem('roadball-level', 'jungle'); }
  else if (st === 'ice') { localStorage.setItem('roadball-jungle', '1'); localStorage.setItem('roadball-ice', '1'); localStorage.setItem('roadball-level', 'ice'); }
  else if (st === 'candy') { localStorage.setItem('roadball-jungle', '1'); localStorage.setItem('roadball-ice', '1'); localStorage.setItem('roadball-candy', '1'); localStorage.setItem('roadball-level', 'candy'); }
  else if (st === 'desert') { localStorage.setItem('roadball-desert', '1'); localStorage.setItem('roadball-level', 'desert'); }
  else if (st === 'sea') { localStorage.setItem('roadball-sea', '1'); localStorage.setItem('roadball-level', 'sea'); }
  else if (st === 'spooky' || st === 'circus' || st === 'psych') { localStorage.setItem('roadball-' + st, '1'); localStorage.setItem('roadball-level', st); }
  else localStorage.setItem('roadball-level', 'city');
  // Dødsskærmens animationer afspilles med det samme, så billedet viser slutresultatet
  if (st === 'dead') document.write('<style>body.dead * { animation-duration: .01s !important; animation-delay: 0s !important; }</style>');
</script>
'@
$src = ([regex]'<head>').Replace($src, $head, 1)
# State 'dead': gør gameOver tilgængelig for testen (kun i testkopien, ikke i spillet)
$src = ([regex]'function gameOver\(').Replace($src, 'window.__gameOver = (...a) => gameOver(...a); function gameOver(', 1)
# State 'finish': gør målstreg-magien tilgængelig for testen
$src = ([regex]'function levelMagic\(').Replace($src, 'window.__levelMagic = (...a) => levelMagic(...a); function levelMagic(', 1)
$test = "$root\_shot.html"
$temp = @($test)
[IO.File]::WriteAllText($test, $src.Replace('</body>', $inject), (New-Object Text.UTF8Encoding $false))

try {
  foreach ($s in $States) {
    $wrap = "$root\_shot_$s.html"; $temp += $wrap
    [IO.File]::WriteAllText($wrap, "<html><body style='margin:0;background:#000'><iframe src='_shot.html?$s' style='width:390px;height:844px;border:0'></iframe></body></html>")
    $u = 'file:///' + ($wrap -replace '\\', '/')
    Start-Process $edge -ArgumentList '--headless=new', "--user-data-dir=$profile", '--hide-scrollbars', '--window-size=600,844',
      '--virtual-time-budget=4500', "--screenshot=$Out\mobile-$s.png", $u -Wait
    $u = 'file:///' + ($test -replace '\\', '/') + '?' + $s
    Start-Process $edge -ArgumentList '--headless=new', "--user-data-dir=$profile", '--hide-scrollbars', '--window-size=1280,800',
      '--virtual-time-budget=4500', '--enable-logging=stderr', '--v=0', "--screenshot=$Out\desktop-$s.png", $u `
      -RedirectStandardError "$Out\console-$s.txt" -Wait
    # Lyd-advarsler er forventede her: testens klik tæller ikke som en rigtig brugers klik
    $errors = Select-String -Path "$Out\console-$s.txt" -Pattern 'CONSOLE' | Where-Object {
      $_.Line -notmatch 'chrome-extension|AudioContext was not allowed|user didn.t interact' }
    if ($errors) { Write-Output "FEJL i '$s':"; $errors | ForEach-Object { Write-Output "  $($_.Line)" } }
  }
} finally {
  Remove-Item $temp -ErrorAction SilentlyContinue
}
Get-ChildItem "$Out\*.png" | Select-Object FullName
