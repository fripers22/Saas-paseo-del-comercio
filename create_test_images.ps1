# Script para crear imágenes de prueba para testing
# Crea imágenes PNG simples usando .NET

Write-Host "Creando imágenes de prueba..." -ForegroundColor Yellow

# Crear directorio para imágenes de prueba
$testDir = ".\test_images"
if (Test-Path $testDir) {
    Remove-Item $testDir -Recurse -Force
}
New-Item -ItemType Directory -Path $testDir | Out-Null

# Cargar assembly para manipular imágenes
Add-Type -AssemblyName System.Drawing

# Función para crear imagen con color sólido
function Create-TestImage {
    param(
        [string]$FilePath,
        [int]$Width = 800,
        [int]$Height = 800,
        [string]$Color = "Blue",
        [string]$Text = ""
    )
    
    $bitmap = New-Object System.Drawing.Bitmap($Width, $Height)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    
    # Llenar con color
    $brush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::$Color)
    $graphics.FillRectangle($brush, 0, 0, $Width, $Height)
    
    # Agregar texto si se especifica
    if ($Text) {
        $font = New-Object System.Drawing.Font("Arial", 48, [System.Drawing.FontStyle]::Bold)
        $textBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
        $graphics.DrawString($Text, $font, $textBrush, 50, 350)
        $font.Dispose()
        $textBrush.Dispose()
    }
    
    # Guardar
    $bitmap.Save($FilePath, [System.Drawing.Imaging.ImageFormat]::Png)
    
    # Limpiar
    $graphics.Dispose()
    $brush.Dispose()
    $bitmap.Dispose()
    
    $fileInfo = Get-Item $FilePath
    $sizeKB = [math]::Round($fileInfo.Length/1024, 2)
    Write-Host "  Creada: $($fileInfo.Name) ($sizeKB KB)" -ForegroundColor Green
}

# Crear 3 imágenes de prueba con diferentes colores
$img1 = Join-Path $testDir "producto1.png"
$img2 = Join-Path $testDir "producto2.png"
$img3 = Join-Path $testDir "producto3.png"
$img4 = Join-Path $testDir "producto_grande.png"

Create-TestImage -FilePath $img1 -Color "DodgerBlue" -Text "Producto 1"
Create-TestImage -FilePath $img2 -Color "OrangeRed" -Text "Producto 2"
Create-TestImage -FilePath $img3 -Color "MediumSeaGreen" -Text "Producto 3"
Create-TestImage -FilePath $img4 -Width 2000 -Height 2000 -Color "Purple" -Text "Grande"

Write-Host ""
Write-Host "Imagenes de prueba creadas en: $testDir" -ForegroundColor Green
$totalFiles = (Get-ChildItem $testDir).Count
Write-Host "Total de archivos: $totalFiles" -ForegroundColor Gray
