/**
 * Utilidades para convertir archivos (File) a base64 y viceversa
 * Necesario para guardar imágenes en localStorage
 */

/**
 * Comprime una imagen antes de convertirla a base64
 * Reduce el tamaño para evitar QuotaExceededError en localStorage
 */
async function compressImage(file: File, maxWidth: number = 800, quality: number = 0.7): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const img = new Image();
      
      img.onload = () => {
        // Crear canvas para redimensionar
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        
        // Calcular nuevas dimensiones manteniendo aspecto
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        
        canvas.width = width;
        canvas.height = height;
        
        // Dibujar imagen redimensionada
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        
        // Convertir a base64 con compresión
        const base64 = canvas.toDataURL('image/jpeg', quality);
        resolve(base64);
      };
      
      img.onerror = () => reject(new Error('Error al cargar imagen'));
      img.src = e.target?.result as string;
    };
    
    reader.onerror = () => reject(new Error('Error al leer archivo'));
    reader.readAsDataURL(file);
  });
}

/**
 * Convierte un File a string base64 (con compresión automática)
 * @param file - Archivo a convertir
 * @returns Promise con string base64 comprimido
 */
export async function fileToBase64(file: File): Promise<string> {
  // Si es imagen, comprimir primero
  if (file.type.startsWith('image/')) {
    return compressImage(file);
  }
  
  // Si no es imagen, convertir directamente
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Error al convertir archivo a base64'));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Error al leer el archivo'));
    };
    
    reader.readAsDataURL(file);
  });
}

/**
 * Convierte un string base64 a File
 * @param base64 - String base64 con prefijo data:
 * @param filename - Nombre del archivo
 * @returns File object
 */
export function base64ToFile(base64: string, filename: string): File {
  // Extraer mime type y data
  const arr = base64.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  
  return new File([u8arr], filename, { type: mime });
}

/**
 * Convierte múltiples Files a array de base64
 * @param files - Array de archivos
 * @returns Promise con array de strings base64
 */
export async function filesToBase64Array(files: File[]): Promise<string[]> {
  const promises = files.map(file => fileToBase64(file));
  return Promise.all(promises);
}

/**
 * Convierte array de base64 a Files
 * @param base64Array - Array de strings base64
 * @param baseFilename - Nombre base para los archivos
 * @returns Array de File objects
 */
export function base64ArrayToFiles(base64Array: string[], baseFilename: string = 'image'): File[] {
  return base64Array.map((base64, index) => {
    return base64ToFile(base64, `${baseFilename}_${index + 1}.jpg`);
  });
}
