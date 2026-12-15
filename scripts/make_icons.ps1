param(
  [string]$OutDir = (Join-Path $PSScriptRoot "..\icons")
)

Add-Type -AssemblyName System.Drawing

$OutDir = [System.IO.Path]::GetFullPath($OutDir)
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

function New-RoundedPath([single]$x, [single]$y, [single]$w, [single]$h, [single]$r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  if ($r -le 0) {
    $path.AddRectangle((New-Object System.Drawing.RectangleF($x, $y, $w, $h)))
    return $path
  }
  $path.AddArc($x, $y, $d, $d, 180, 90)
  $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function New-IconBitmap([int]$size) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.Clear([System.Drawing.Color]::Transparent)
  $s = [single]$size

  # Rounded terracotta tile with a soft diagonal gradient.
  $pad = $s * 0.045
  $tile = New-RoundedPath $pad $pad ($s - 2 * $pad) ($s - 2 * $pad) ($s * 0.225)
  $rect = New-Object System.Drawing.RectangleF(0, 0, $s, $s)
  $grad = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, [System.Drawing.Color]::FromArgb(238, 122, 76), [System.Drawing.Color]::FromArgb(170, 55, 32), 52)
  $g.FillPath($grad, $tile)

  # Waveform / voice bars.
  $barW = $s * 0.082
  $centers = @(0.235, 0.365, 0.5, 0.635, 0.765)
  $heights = @(0.22, 0.4, 0.58, 0.38, 0.24)
  $midY = $s * 0.525
  for ($i = 0; $i -lt $centers.Count; $i++) {
    $cx = $s * $centers[$i]
    $bh = $s * $heights[$i]
    $bar = New-RoundedPath ($cx - $barW / 2) ($midY - $bh / 2) $barW $bh ($barW / 2)
    if ($i -eq 2) {
      $brush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 219, 160))
    } else {
      $brush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 247, 235))
    }
    $g.FillPath($brush, $bar)
    $brush.Dispose()
    $bar.Dispose()
  }

  # Small spark dot above the right shoulder of the middle bar.
  $dotBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 219, 160))
  $dotR = $s * 0.038
  $g.FillEllipse($dotBrush, $s * 0.705 - $dotR, $s * 0.285 - $dotR, $dotR * 2, $dotR * 2)

  $g.Dispose()
  return $bmp
}

$sizes = 16, 24, 32, 48, 64, 128, 256, 512, 1024
foreach ($size in $sizes) {
  $bmp = New-IconBitmap $size
  $file = Join-Path $OutDir ("lyripin-{0}.png" -f $size)
  $bmp.Save($file, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
}

Copy-Item (Join-Path $OutDir "lyripin-32.png") (Join-Path $OutDir "32x32.png") -Force
Copy-Item (Join-Path $OutDir "lyripin-128.png") (Join-Path $OutDir "128x128.png") -Force
Copy-Item (Join-Path $OutDir "lyripin-256.png") (Join-Path $OutDir "128x128@2x.png") -Force
Copy-Item (Join-Path $OutDir "lyripin-512.png") (Join-Path $OutDir "icon.png") -Force
Write-Output "PNG icons written to $OutDir"
