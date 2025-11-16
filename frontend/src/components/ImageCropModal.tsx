import { useState, useCallback, useEffect } from 'react';
import Cropper from 'react-easy-crop';
import '../styles/ImageCropModal.css';

interface ImageCropModalProps {
  image: string | null;
  onCropComplete: (croppedImage: Blob) => void;
  onCancel: () => void;
  aspectRatio?: number;
  title?: string;
}

interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface CroppedAreaPixels extends Area {}

const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.setAttribute('crossOrigin', 'anonymous');
    image.src = url;
  });

async function getCroppedImg(
  imageSrc: string,
  pixelCrop: CroppedAreaPixels
): Promise<Blob> {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('No se pudo obtener el contexto del canvas');
  }

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  // Rellenar con fondo blanco para espacios vacíos
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Calcular la posición de la imagen dentro del área de recorte
  const sourceX = Math.max(0, pixelCrop.x);
  const sourceY = Math.max(0, pixelCrop.y);
  const sourceWidth = Math.min(pixelCrop.width, image.width - sourceX);
  const sourceHeight = Math.min(pixelCrop.height, image.height - sourceY);
  
  const destX = Math.max(0, -pixelCrop.x);
  const destY = Math.max(0, -pixelCrop.y);

  // Dibujar solo la parte de la imagen que está dentro del área de recorte
  if (sourceWidth > 0 && sourceHeight > 0) {
    ctx.drawImage(
      image,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      destX,
      destY,
      sourceWidth,
      sourceHeight
    );
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('Error al crear el blob de la imagen'));
      }
    }, 'image/jpeg', 0.95);
  });
}

export default function ImageCropModal({
  image,
  onCropComplete,
  onCancel,
  aspectRatio = 1,
  title = 'Ajustar imagen'
}: ImageCropModalProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [minZoom, setMinZoom] = useState(0.5);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<CroppedAreaPixels | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Calcular el zoom mínimo basado en las dimensiones de la imagen
  useEffect(() => {
    if (!image) return;
    
    // Permitir ver toda la imagen para ambos tipos de recorte
    setMinZoom(0.5);
    setZoom(0.5);
  }, [image, aspectRatio]);

  const onCropChange = useCallback((newCrop: { x: number; y: number }) => {
    setCrop(newCrop);
  }, []);

  const onZoomChange = useCallback((newZoom: number) => {
    setZoom(newZoom);
  }, []);

  const onCropAreaChange = useCallback(
    (_croppedArea: Area, croppedAreaPixels: CroppedAreaPixels) => {
      setCroppedAreaPixels(croppedAreaPixels);
    },
    []
  );

  const handleSave = async () => {
    if (!image || !croppedAreaPixels) return;
    
    try {
      setIsProcessing(true);
      const croppedImage = await getCroppedImg(image, croppedAreaPixels);
      onCropComplete(croppedImage);
    } catch (error) {
      console.error('Error al recortar la imagen:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!image) return null;

  return (
    <div className="image-crop-modal-overlay">
      <div className="image-crop-modal">
        {/* Header */}
        <div className="image-crop-header">
          <h3 className="image-crop-title">{title}</h3>
          <button
            type="button"
            onClick={onCancel}
            className="image-crop-close"
            disabled={isProcessing}
          >
            ✕
          </button>
        </div>

        {/* Área de recorte */}
        <div className="image-crop-container">
          <Cropper
            image={image}
            crop={crop}
            zoom={zoom}
            aspect={aspectRatio}
            onCropChange={onCropChange}
            onZoomChange={onZoomChange}
            onCropComplete={onCropAreaChange}
            objectFit="contain"
            showGrid={true}
            restrictPosition={false}
            minZoom={minZoom}
            maxZoom={3}
          />
        </div>

        {/* Controles */}
        <div className="image-crop-controls">
          <div className="image-crop-zoom-control">
            <label className="image-crop-label">
              <span className="image-crop-label-icon">🔍</span>
              Zoom
            </label>
            <div className="image-crop-slider-wrapper">
              <span className="image-crop-slider-value">-</span>
              <input
                type="range"
                min={minZoom}
                max={3}
                step={0.1}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="image-crop-slider"
                disabled={isProcessing}
              />
              <span className="image-crop-slider-value">+</span>
            </div>
          </div>

          <div className="image-crop-instructions">
            <p className="image-crop-instruction-text">
              💡 <strong>Tip:</strong> Arrastra la imagen para reposicionar y usa el zoom para ajustar el tamaño
            </p>
          </div>
        </div>

        {/* Footer con botones */}
        <div className="image-crop-footer">
          <button
            type="button"
            onClick={onCancel}
            className="image-crop-btn cancel"
            disabled={isProcessing}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="image-crop-btn save"
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <span className="image-crop-spinner"></span>
                Procesando...
              </>
            ) : (
              <>
                <span className="image-crop-btn-icon">✓</span>
                Guardar recorte
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
