#requires -Version 5.1
<#
  generate-media.ps1 — Génère TOUS les visuels du site (placeholders EXEMPLE)
  Outils requis : Windows + System.Drawing (natif) + ffmpeg.exe dans .tooling/
  (ffmpeg n'est PAS dans le dépôt — voir README, section « Régénérer les visuels »).

  Sorties (dans assets/) :
    img/og-tenue-de-rue.jpg     og:image 1200×630
    img/hero-poster.jpg         affiche du hero 1920×1080
    img/cat-*.jpg               cartes catégories 480×640
    img/exemple-*.jpg           photos produits (placeholders) 480×600
    img/vu-*.jpg                « Vu à la boutique » 480×480
    img/apple-touch-icon.png    180×180
    video/hero.mp4 + hero.webm  hero muette 10 s, 1280×720
    video/frames/ (intermédiaire, supprimé)
  Tout visuel généré porte la mention EXEMPLE : ce sont des placeholders
  à remplacer par de vraies photos (voir README, checklist shooting).
#>

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$imgOut = Join-Path $root 'assets\img'
$vidOut = Join-Path $root 'assets\video'
Remove-Item $imgOut -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item $vidOut -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force $imgOut, $vidOut | Out-Null

# ---------- Palette (mesurée WCAG — voir PLAN.md) ----------
$F = [System.Drawing.Color]::FromArgb(22, 22, 26)     # fond anthracite
$C = [System.Drawing.Color]::FromArgb(34, 34, 40)     # carbone : cartes
$C2 = [System.Drawing.Color]::FromArgb(42, 42, 49)    # carbone relevé
$T = [System.Drawing.Color]::FromArgb(244, 240, 232)  # crème : texte
$T2 = [System.Drawing.Color]::FromArgb(184, 180, 169) # gris doux
$A = [System.Drawing.Color]::FromArgb(255, 92, 0)     # orange safety : CTA
$brushF = [System.Drawing.SolidBrush]::new($F)
$brushC = [System.Drawing.SolidBrush]::new($C)
$brushC2 = [System.Drawing.SolidBrush]::new($C2)
$brushT = [System.Drawing.SolidBrush]::new($T)
$brushT2 = [System.Drawing.SolidBrush]::new($T2)
$brushA = [System.Drawing.SolidBrush]::new($A)

$impact = 'Impact'
$inter = 'Segoe UI Semibold'
$interRegular = 'Segoe UI'

function New-Bitmap([int]$w, [int]$h) {
  $bmp = [System.Drawing.Bitmap]::new($w, $h, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $g.TextRenderingHint = 'ClearTypeGridFit'
  $g.InterpolationMode = 'HighQualityBicubic'
  return @{ Bmp = $bmp; G = $g; W = $w; H = $h }
}
function Save-Jpeg($canvas, [string]$path, [int]$quality = 82) {
  $enc = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
  $params = [System.Drawing.Imaging.EncoderParameters]::new(1)
  $params.Param[0] = [System.Drawing.Imaging.EncoderParameter]::new([System.Drawing.Imaging.Encoder]::Quality, [long]$quality)
  $canvas.G.Dispose()
  $canvas.Bmp.Save($path, $enc, $params)
  $canvas.Bmp.Dispose()
}
function Draw-Monogram($g, [float]$x, [float]$y, [float]$size) {
  # Carré orange + « TDR » anthracite — géométrique, jamais d'ombre
  $r = $size * 0.22
  $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
  $path.AddArc($x, $y, 2 * $r, 2 * $r, 180, 90)
  $path.AddArc($x + $size - 2 * $r, $y, 2 * $r, 2 * $r, 270, 90)
  $path.AddArc($x + $size - 2 * $r, $y + $size - 2 * $r, 2 * $r, 2 * $r, 0, 90)
  $path.AddArc($x, $y + $size - 2 * $r, 2 * $r, 2 * $r, 90, 90)
  $path.CloseFigure()
  $g.FillPath($brushA, $path)
  $f = [System.Drawing.Font]::new($impact, $size * 0.52, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $fmt = [System.Drawing.StringFormat]::new(); $fmt.Alignment = 'Center'; $fmt.LineAlignment = 'Center'
  $rect = [System.Drawing.RectangleF]::new($x, $y + $size * 0.04, $size, $size)
  $g.DrawString('TDR', $f, $brushF, $rect, $fmt)
  $f.Dispose()
}
function Draw-Tag($g, [string]$texte, [float]$xRight, [float]$y, [System.Drawing.Font]$font, [System.Drawing.Brush]$brush, [System.Drawing.Pen]$pen) {
  $size = $g.MeasureString($texte, $font)
  $pad = 10
  $rect = [System.Drawing.RectangleF]::new($xRight - $size.Width - $pad * 2, $y, $size.Width + $pad * 2, $size.Height + 8)
  $g.DrawRectangle($pen, [System.Drawing.Rectangle]::new($rect.X, $rect.Y, $rect.Width, $rect.Height))
  $g.DrawString($texte, $font, $brush, $rect.X + $pad, $rect.Y + 4)
}
$penLigne = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(60, $T), 2)
$fontTag = [System.Drawing.Font]::new($inter, 15, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)

# =====================================================
# 1. og-image (1200×630) — partagée sur les réseaux
# =====================================================
function New-Og {
  $cv = New-Bitmap 1200 630
  $g = $cv.G
  $g.Clear($F)
  # Diagonale d'accent discrète (droite franche, pas un dégradé)
  $pts = @([System.Drawing.PointF]::new(760, 0), [System.Drawing.PointF]::new(1200, 0), [System.Drawing.PointF]::new(1200, 630))
  $g.FillPolygon($brushC, $pts)
  Draw-Monogram $g 120 190 250
  $fWord = [System.Drawing.Font]::new($impact, 96, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $g.DrawString('TENUE DE RUE', $fWord, $brushT, 430, 250)
  $fBase = [System.Drawing.Font]::new($interRegular, 34, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $g.DrawString('La rue en stock.', $fBase, $brushT2, 434, 360)
  $g.FillRectangle($brushA, 434, 420, 220, 8)
  $fSmall = [System.Drawing.Font]::new($inter, 20, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $g.DrawString('DROP CHAQUE MERCREDI', $fSmall, $brushA, 434, 450)
  $fWord.Dispose(); $fBase.Dispose(); $fSmall.Dispose()
  Save-Jpeg $cv (Join-Path $imgOut 'og-tenue-de-rue.jpg') 85
}

# =====================================================
# 2. hero-poster (1920×1080) — affiche avant chargement vidéo
# =====================================================
function New-HeroPoster {
  $cv = New-Bitmap 1920 1080
  $g = $cv.G
  $g.Clear($F)
  # Grand monogramme en filigrane à droite
  $penGhost = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(36, $T), 3)
  $g.DrawRectangle($penGhost, 1180, 120, 560, 560)
  $fGhost = [System.Drawing.Font]::new($impact, 300, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $g.DrawString('TDR', $fGhost, [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(30, $T)), 1215, 205)
  # Accroche principale
  $f1 = [System.Drawing.Font]::new($impact, 235, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $g.DrawString('LA RUE', $f1, $brushT, 60, 190)
  $g.DrawString('EN STOCK.', $f1, $brushT, 60, 425)
  $g.FillRectangle($brushA, 68, 700, 330, 12)
  $f2 = [System.Drawing.Font]::new($inter, 36, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $g.DrawString('DROP CHAQUE MERCREDI', $f2, $brushA, 68, 750)
  $f3 = [System.Drawing.Font]::new($interRegular, 26, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $g.DrawString('Streetwear en boutique — joggers, baggies, survêtements, bodys.', $f3, $brushT2, 68, 810)
  $f1.Dispose(); $f2.Dispose(); $f3.Dispose(); $fGhost.Dispose()
  Save-Jpeg $cv (Join-Path $imgOut 'hero-poster.jpg') 82
}

# =====================================================
# 3. Cartes catégories (480×640)
# =====================================================
$categories = @(
  @{ id = 'joggers';    mot = 'JOGGERS' }
  @{ id = 'baggies';    mot = 'BAGGIES' }
  @{ id = 'survetements'; mot = "SURV$([char]0x00CA)TEMENTS" }
  @{ id = 'bodys';      mot = 'BODYS' }
  @{ id = 'accessoires'; mot = 'ACCESSOIRES' }
)
foreach ($cat in $categories) {
  $cv = New-Bitmap 480 640
  $g = $cv.G
  $g.Clear($C)
  # Bandeau orange en diagonale basse (bloc, pas dégradé)
  $g.FillPolygon($brushA, @([System.Drawing.PointF]::new(0, 560), [System.Drawing.PointF]::new(480, 470), [System.Drawing.PointF]::new(480, 640), [System.Drawing.PointF]::new(0, 640)))
  $fMot = [System.Drawing.Font]::new($impact, $(if ($cat.mot.Length -gt 9) { 54 } else { 88 }), [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $g.DrawString($cat.mot, $fMot, $brushT, 28, 330)
  Draw-Monogram $g 28 28 64
  Draw-Tag $g 'EXEMPLE' 452 36 $fontTag $brushT $penLigne
  $fNote = [System.Drawing.Font]::new($inter, 17, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $g.DrawString('PHOTO BOUTIQUE À REMPLACER', $fNote, $brushF, 28, 565)
  $fMot.Dispose(); $fNote.Dispose()
  Save-Jpeg $cv (Join-Path $imgOut "cat-$($cat.id).jpg") 80
}

# =====================================================
# 4. Photos produits placeholders (480×600)
# =====================================================
$produits = (Get-Content (Join-Path $root 'data\produits.json') -Raw -Encoding UTF8 | ConvertFrom-Json).produits
foreach ($p in $produits) {
  $cv = New-Bitmap 480 600
  $g = $cv.G
  $g.Clear($C)
  # Grand bloc coloré en haut (couleur du produit)
  $cleCouleur = ($p.couleurs[0] -replace '[èéêë]', 'e').ToLower()
  $couleurFond = @{ noir = '#1E1E24'; gris = '#3A3A44'; kaki = '#333B2E'; brut = '#2E2A26'; creme = '#E8E2D2' }[$cleCouleur]
  if (-not $couleurFond) { $couleurFond = '#26262C' }
  $cf = [System.Drawing.ColorTranslator]::FromHtml($couleurFond)
  $g.FillRectangle([System.Drawing.SolidBrush]::new($cf), 0, 0, 480, 390)
  # Silhouette générique (mannequin abstrait) — honnête si non figuratif ? Non : bloc + monogramme
  Draw-Monogram $g 190 130 100
  Draw-Tag $g 'EXEMPLE' 452 24 $fontTag $brushT $penLigne
  # Zone texte bas
  $g.FillRectangle($brushC, 0, 390, 480, 210)
  $g.FillRectangle($brushA, 0, 390, 480, 5)
  $fNom = [System.Drawing.Font]::new($inter, 23, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $g.DrawString($p.nom.ToUpper(), $fNom, $brushT, [System.Drawing.RectangleF]::new(26, 415, 428, 60))
  $fPrix = [System.Drawing.Font]::new($impact, 44, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $prix = "{0} {1}" -f ($p.prix_cents / 100).ToString('N2').Replace('.', ','), [char]0x20AC
  $g.DrawString($prix, $fPrix, $brushT, 26, 468)
  $fNote = [System.Drawing.Font]::new($inter, 13, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $g.DrawString('EXEMPLE — PHOTO À REMPLACER', $fNote, $brushA, 26, 552)
  $fNom.Dispose(); $fPrix.Dispose(); $fNote.Dispose()
  $file = 'exemple-' + ($p.id -replace '^EXEMPLE-', '') + '.jpg'
  Save-Jpeg $cv (Join-Path $imgOut $file) 80
}

# =====================================================
# 5. « Vu à la boutique » (480×480) — illustrations plates
# =====================================================
# vu-1 : devanture
$cv = New-Bitmap 480 480; $g = $cv.G
$g.Clear($F)
$g.FillRectangle($brushC, 60, 70, 360, 330)          # façade
$g.DrawRectangle($penLigne, 60, 70, 360, 330)
$g.FillRectangle($brushA, 90, 95, 300, 56)           # enseigne
$fEnseigne = [System.Drawing.Font]::new($impact, 34, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$g.DrawString('TENUE DE RUE', $fEnseigne, $brushF, 105, 104)
$g.FillRectangle($brushF, 200, 210, 80, 190)         # porte
$g.DrawRectangle($penLigne, 200, 210, 80, 190)
$g.FillPolygon($brushC2, @([System.Drawing.PointF]::new(0, 400), [System.Drawing.PointF]::new(480, 400), [System.Drawing.PointF]::new(480, 480), [System.Drawing.PointF]::new(0, 480)))  # trottoir
Save-Jpeg $cv (Join-Path $imgOut 'vu-1.jpg') 80
# vu-2 : portants
$cv = New-Bitmap 480 480; $g = $cv.G
$g.Clear($C)
foreach ($y in 90, 250) {
  $g.FillRectangle($brushT2, 40, $y, 400, 6)
  for ($i = 0; $i -lt 6; $i++) {
    $x = 70 + $i * 68
    $g.FillPolygon($brushC2, @([System.Drawing.PointF]::new($x, $y + 6), [System.Drawing.PointF]::new($x + 26, $y + 52), [System.Drawing.PointF]::new($x - 26, $y + 52)))  # vêtement
    $g.DrawLine($penLigne, $x, $y + 6, $x, $y + 22)
  }
}
$g.FillRectangle($brushA, 40, 430, 400, 8)
$fVu2 = [System.Drawing.Font]::new($inter, 16, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$g.DrawString('EXEMPLE — PORTANTS', $fVu2, $brushT2, 40, 20)
Save-Jpeg $cv (Join-Path $imgOut 'vu-2.jpg') 80
# vu-3 : détail tissu (rayures + fil orange)
$cv = New-Bitmap 480 480; $g = $cv.G
for ($i = 0; $i -lt 12; $i++) {
  $col = [System.Drawing.Color]::FromArgb($(if ($i % 2) { 244 } else { 34 }), $(if ($i % 2) { 240 } else { 34 }), $(if ($i % 2) { 232 } else { 40 }))
  $g.FillRectangle([System.Drawing.SolidBrush]::new($col), 0, $i * 40, 480, 40)
}
$g.FillRectangle($brushA, 0, 226, 480, 6)
$fVu3 = [System.Drawing.Font]::new($impact, 40, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$g.DrawString('TDR', $fVu3, $brushA, 30, 200)
Save-Jpeg $cv (Join-Path $imgOut 'vu-3.jpg') 80
# vu-4 : comptoir & caps
$cv = New-Bitmap 480 480; $g = $cv.G
$g.Clear($C2)
$g.FillRectangle($brushC, 30, 260, 420, 170)          # comptoir
$g.DrawRectangle($penLigne, 30, 260, 420, 170)
foreach ($x in 90, 190, 290) {
  $g.FillEllipse($brushA, $x, 190, 64, 40)            # casquettes
  $g.FillRectangle($brushA, $x + 4, 225, 56, 14)
}
Draw-Monogram $g 36 36 56
$fVu4 = [System.Drawing.Font]::new($inter, 16, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$g.DrawString('EXEMPLE — COMPTOIR', $fVu4, $brushT2, 36, 110)
Save-Jpeg $cv (Join-Path $imgOut 'vu-4.jpg') 80

# =====================================================
# 6. apple-touch-icon 180×180
# =====================================================
$cv = New-Bitmap 180 180
$cv.G.Clear($A)
$fIcon = [System.Drawing.Font]::new($impact, 78, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$fmt = [System.Drawing.StringFormat]::new(); $fmt.Alignment = 'Center'; $fmt.LineAlignment = 'Center'
$cv.G.DrawString('TDR', $fIcon, $brushF, [System.Drawing.RectangleF]::new(0, 10, 180, 170), $fmt)
$cv.G.Dispose()
$cv.Bmp.Save((Join-Path $imgOut 'apple-touch-icon.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$cv.Bmp.Dispose()

New-Og
New-HeroPoster

Write-Host 'Images générées.'
Get-ChildItem $imgOut | Sort-Object Name | Select-Object Name, Length
