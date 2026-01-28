# Script para lanzar VS Code con optimizaciones de hardware
# GPU NVIDIA GTX 1650 Ti + 24GB RAM

$vscodeArgs = @(
    "--max-memory=8192",                    # 8GB de RAM para VS Code
    "--disable-gpu-driver-bug-workarounds", # Usar GPU sin restricciones
    "--enable-gpu-rasterization",           # Rasterización por GPU
    "--enable-zero-copy",                   # Transferencia GPU más rápida
    "--enable-hardware-overlays",           # Overlays de hardware
    "--disable-software-rasterizer",        # Forzar hardware, no software
    "--js-flags=--max-old-space-size=8192", # 8GB para el motor JS
    "--disable-features=CalculateNativeWinOcclusion" # Mejor rendimiento en Windows
)

Write-Host "Lanzando VS Code con optimizaciones de GPU/RAM..." -ForegroundColor Green
Write-Host "GPU: NVIDIA GTX 1650 Ti (4GB)" -ForegroundColor Cyan
Write-Host "RAM asignada: 8GB de 24GB disponibles" -ForegroundColor Cyan
Write-Host ""

& code $vscodeArgs .

Write-Host ""
Write-Host "VS Code lanzado. Verifica el rendimiento." -ForegroundColor Green
