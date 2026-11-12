#requires -Version 5.1
<#
  generate-video.ps1 — Diaporama cinéma 10 s (EXEMPLE, à remplacer)
  Rend chaque frame en PNG (System.Drawing) puis encode via ffmpeg.exe
  (binaire volontairement HORS dépôt : voir README, section vidéo).
  Sorties : assets/video/hero.mp4 (H.264) + assets/video/hero.webm (VP9)
  Muette, sans piste audio. 1280×720 @25fps. Pas de personnes filmées :
  typographie cinétique + monogramme — c'est la mascotte de la marque.
#>

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$ffmpeg = Join-Path (Split-Path -Parent $root) '.tooling\ffmpeg.exe'
if (-not (Test-Path $ffmpeg)) { throw "ffmpeg.exe introuvable : $ffmpeg (voir README)" }

$outDir = Join-Path $root 'assets\video'
$framesDir = Join-Path $outDir 'frames'
Remove-Item $outDir -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force $framesDir | Out-Null

$colF = [System.Drawing.Color]::FromArgb(22, 22, 26)
$colC = [System.Drawing.Color]::FromArgb(34, 34, 40)
$colT = [System.Drawing.Color]::FromArgb(244, 240, 232)
$colT2 = [System.Drawing.Color]::FromArgb(184, 180, 169)
$colA = [System.Drawing.Color]::FromArgb(255, 92, 0)
$brushF = [System.Drawing.SolidBrush]::new($colF)
$brushC = [System.Drawing.SolidBrush]::new($colC)
$brushT = [System.Drawing.SolidBrush]::new($colT)
$brushT2 = [System.Drawing.SolidBrush]::new($colT2)
$brushA = [System.Drawing.SolidBrush]::new($colA)

function ease([double]$t) { $x = [math]::Max(0, [math]::Min(1, $t)); return 1 - [math]::Pow(1 - $x, 3) }
function alphaBrush([System.Drawing.Color]$col, [double]$a) {
  $b = [math]::Max(0, [math]::Min(255, [int]($a * 255)))
  [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb($b, $col))
}
function Draw-MonogramFrame($g, [float]$x, [float]$y, [float]$size, [double]$scale = 1.0, [double]$alpha = 1.0) {
  $s = $size * [float][math]::Max(0.01, $scale)
  $dx = $x + ($size - $s) / 2; $dy = $y + ($size - $s) / 2
  $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
  $r = $s * 0.22
  $path.AddArc($dx, $dy, 2 * $r, 2 * $r, 180, 90)
  $path.AddArc($dx + $s - 2 * $r, $dy, 2 * $r, 2 * $r, 270, 90)
  $path.AddArc($dx + $s - 2 * $r, $dy + $s - 2 * $r, 2 * $r, 2 * $r, 0, 90)
  $path.AddArc($dx, $dy + $s - 2 * $r, 2 * $r, 2 * $r, 90, 90)
  $path.CloseFigure()
  $g.FillPath((alphaBrush $colA $alpha), $path)
  $f = [System.Drawing.Font]::new('Impact', $s * 0.52, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $fmt = [System.Drawing.StringFormat]::new(); $fmt.Alignment = 'Center'; $fmt.LineAlignment = 'Center'
  $rect = [System.Drawing.RectangleF]::new($dx, $dy + $s * 0.04, $s, $s)
  $g.DrawString('TDR', $f, (alphaBrush $colF $alpha), $rect, $fmt)
  $f.Dispose()
}
function Draw-Vignette($g, [int]$w, [int]$h) {
  # Vignette discrète : 4 coins assombris (blocs translucides), jamais de dégradés de marque
  $pen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(28, 0, 0, 0), 1)
  for ($i = 0; $i -lt 90; $i += 6) {
    $g.DrawRectangle($pen, $i, $i, $w - 2 * $i, $h - 2 * $i)
  }
}

$W = 1280; $H = 720; $FPS = 25; $DUREE = 10; $TOTAL = $FPS * $DUREE
Write-Host "Rendu de $TOTAL frames…"
for ($i = 0; $i -lt $TOTAL; $i++) {
  $bmp = [System.Drawing.Bitmap]::new($W, $H, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $g.TextRenderingHint = 'ClearTypeGridFit'
  $g.Clear($colF)
  $t = $i / $FPS

  # ----- Phase A (0–0.96 s) : monogramme scale-in centré -----
  if ($t -lt 1.0) {
    $k = ease ($t / 1.0)
    $scale = 0.55 + 0.45 * $k
    Draw-MonogramFrame $g ($W / 2 - 110) ($H / 2 - 110) 220 $scale 1.0
  }
  # ----- Phase B (1–4 s) : « LA RUE » + « EN STOCK. » + barre -----
  elseif ($t -lt 4.0) {
    $pB = $t - 1.0
    # monogramme réduit à gauche
    Draw-MonogramFrame $g 70 70 118 1.0 1.0
    $k1 = ease ($pB / 0.8)
    $y1 = 190 + (1 - $k1) * 90
    $f1 = [System.Drawing.Font]::new('Impact', 168, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $g.DrawString('LA RUE', $f1, (alphaBrush $colT $k1), 80, $y1)
    $pB2 = $t - 1.9
    if ($pB2 -gt 0) {
      $k2 = ease ($pB2 / 0.8)
      $y2 = 380 + (1 - $k2) * 90
      $f2 = [System.Drawing.Font]::new('Impact', 168, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
      $g.DrawString('EN STOCK', $f2, (alphaBrush $colT $k2), 80, $y2)
      # point orange
      $fDot = [System.Drawing.Font]::new('Impact', 168, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
      $wStock = $g.MeasureString('EN STOCK', $fDot).Width
      $g.DrawString('.', $fDot, (alphaBrush $colA $k2), 80 + $wStock - 30, $y2)
      # barre orange qui s'étend
      $barre = 340 * (ease ([math]::Max(0, ($pB2 - 0.4) / 0.8)))
      if ($barre -gt 0) { $g.FillRectangle($brushA, 84, 590, $barre, 10) }
      $f1.Dispose(); $f2.Dispose(); $fDot.Dispose()
    } else { $f1.Dispose() }
  }
  # ----- Phase C (4–7 s) : drop du mercredi -----
  elseif ($t -lt 7.0) {
    $pC = $t - 4.0
    $k = ease ($pC / 0.6)
    $fOver = [System.Drawing.Font]::new('Segoe UI Semibold', 26, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $g.DrawString('C H A Q U E   M E R C R E D I', $fOver, (alphaBrush $colA $k), 84, 120)
    $fBig = [System.Drawing.Font]::new('Impact', 205, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $kBig = ease ([math]::Max(0, ($pC - 0.15) / 0.7))
    $yBig = 210 + (1 - $kBig) * 70
    $g.DrawString('DROP', $fBig, (alphaBrush $colT $kBig), 76, $yBig)
    $kSmall = ease ([math]::Max(0, ($pC - 0.8) / 0.6))
    $fSub = [System.Drawing.Font]::new('Segoe UI', 34, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $g.DrawString('11h30, en boutique.', $fSub, (alphaBrush $colT2 $kSmall), 84, 500)
    $g.DrawString('Stock réel, taillé au compte-goutte.', $fSub, (alphaBrush $colT2 $kSmall), 84, 548)
    $fOver.Dispose(); $fBig.Dispose(); $fSub.Dispose()
  }
  # ----- Phase D (7–10 s) : carte de fin — adresse publique -----
  else {
    $pD = $t - 7.0
    $k = ease ($pD / 0.7)
    Draw-MonogramFrame $g 84 210 150 1.0 $k
    $fName = [System.Drawing.Font]::new('Impact', 96, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $fBase = [System.Drawing.Font]::new('Segoe UI', 30, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $g.DrawString('TENUE DE RUE', $fName, (alphaBrush $colT $k), 268, 222)
    $g.DrawString('La rue en stock.', $fBase, (alphaBrush $colT2 $k), 272, 340)
    $g.FillRectangle((alphaBrush $colA $k), 272, 392, 210, 8)
    $fUrl = [System.Drawing.Font]::new('Segoe UI Semibold', 22, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $g.DrawString('T E N U E - D E - R U E . F R', $fUrl, (alphaBrush $colT $k), 272, 430)
    $fName.Dispose(); $fBase.Dispose(); $fUrl.Dispose()
  }

  Draw-Vignette $g $W $H
  $file = Join-Path $framesDir ('f_{0:d4}.png' -f $i)
  $g.Dispose()
  $bmp.Save($file, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
}
Write-Host 'Frames rendues. Encodage…'

# H.264 — universel, léger
& $ffmpeg -y -loglevel error -framerate $FPS -i (Join-Path $framesDir 'f_%04d.png') `
  -c:v libx264 -profile:v high -crf 23 -preset slow -pix_fmt yuv420p -movflags +faststart `
  (Join-Path $outDir 'hero.mp4')
# VP9 — léger aussi, meilleur pour chrome/android
& $ffmpeg -y -loglevel error -framerate $FPS -i (Join-Path $framesDir 'f_%04d.png') `
  -c:v libvpx-vp9 -crf 33 -b:v 0 -row-mt 1 `
  (Join-Path $outDir 'hero.webm')

Remove-Item $framesDir -Recurse -Force
Write-Host 'Vidéos générées :'
Get-ChildItem $outDir | Select-Object Name, Length
