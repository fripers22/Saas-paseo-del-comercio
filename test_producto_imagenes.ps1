# Script para probar creación de producto con imágenes
# Usa multipart/form-data para enviar imágenes

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "TEST: Crear Producto con Imagenes" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Verificar que existan las imágenes
if (-not (Test-Path ".\test_images\producto1.png")) {
    Write-Host "Error: Ejecuta primero create_test_images.ps1" -ForegroundColor Red
    exit 1
}

# Preparar boundary para multipart/form-data
$boundary = [System.Guid]::NewGuid().ToString()
$LF = "`r`n"

# Función para construir multipart body
function Get-MultipartBody {
    param(
        [hashtable]$Fields,
        [hashtable]$Files,
        [string]$Boundary
    )
    
    $bodyLines = @()
    
    # Agregar campos de texto
    foreach ($field in $Fields.GetEnumerator()) {
        $bodyLines += "--$Boundary"
        $bodyLines += "Content-Disposition: form-data; name=`"$($field.Key)`""
        $bodyLines += ""
        $bodyLines += $field.Value
    }
    
    # Agregar archivos
    foreach ($file in $Files.GetEnumerator()) {
        $filePath = $file.Value
        $fileName = Split-Path $filePath -Leaf
        $fileBytes = [System.IO.File]::ReadAllBytes($filePath)
        $fileContent = [System.Text.Encoding]::GetEncoding("iso-8859-1").GetString($fileBytes)
        
        $bodyLines += "--$Boundary"
        $bodyLines += "Content-Disposition: form-data; name=`"$($file.Key)`"; filename=`"$fileName`""
        $bodyLines += "Content-Type: image/png"
        $bodyLines += ""
        $bodyLines += $fileContent
    }
    
    # Final boundary
    $bodyLines += "--$Boundary--"
    $bodyLines += ""
    
    return ($bodyLines -join $LF)
}

Write-Host "Preparando datos del producto..." -ForegroundColor Yellow

# Datos del producto
$productData = @{
    nombre = "Camiseta Test 2024"
    descripcion = "Una camiseta de prueba para validar el sistema completo"
    precio = "49.90"
    categoria_producto = "ropa"
    tiene_envio = "true"
    stock_disponible = "true"
    cantidad_disponible = "15"
}

# Imágenes
$productImages = @{
    imagenes = ".\test_images\producto1.png"
    imagenes = ".\test_images\producto2.png"
}

Write-Host "Construyendo request multipart..." -ForegroundColor Yellow

# Nota: PowerShell tiene limitaciones con multipart/form-data complejo
# Voy a usar un enfoque alternativo con Invoke-RestMethod

try {
    # Preparar archivos
    $filePath1 = Resolve-Path ".\test_images\producto1.png"
    $filePath2 = Resolve-Path ".\test_images\producto2.png"
    
    # Crear form manualmente
    $form = @{
        nombre = "Camiseta Test 2024"
        descripcion = "Una camiseta de prueba para validar el sistema completo"
        precio = "49.90"
        categoria_producto = "ropa"
        tiene_envio = "true"
        stock_disponible = "true"
        cantidad_disponible = "15"
        imagenes = Get-Item -Path $filePath1
    }
    
    Write-Host "Enviando request a /producto/crear..." -ForegroundColor Yellow
    Write-Host "URL: http://localhost:5000/producto/crear" -ForegroundColor Gray
    
    # Este approach no funcionará bien en PowerShell 5.1, necesitamos otra estrategia
    Write-Host ""
    Write-Host "Limitacion: PowerShell 5.1 no soporta multiples archivos facilmente" -ForegroundColor Yellow
    Write-Host "Alternativa: Usar curl o crear producto y luego agregar imagenes" -ForegroundColor Yellow
    Write-Host ""
    
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Alternativa: Crear sin imagenes y luego agregarlas" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan
