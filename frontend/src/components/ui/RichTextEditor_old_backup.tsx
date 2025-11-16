import { useState, useRef, useEffect } from 'react';
import '../../styles/RichTextEditor.css';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onHeightChange?: (height: number) => void;
}

export default function RichTextEditor({ value, onChange, placeholder = 'Escribe la descripción...', onHeightChange }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageCount, setImageCount] = useState(0);
  const [draggingImage, setDraggingImage] = useState<HTMLImageElement | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [editorHeight, setEditorHeight] = useState(500);
  const [isResizing, setIsResizing] = useState(false);
  const [dragPlaceholder, setDragPlaceholder] = useState<HTMLDivElement | null>(null);
  
  // Estados para redimensionamiento de imágenes
  const [imageSizeDisplay, setImageSizeDisplay] = useState<{ width: number; height: number } | null>(null);
  
  // Usar refs para valores que necesitamos en los callbacks
  const isResizingRef = useRef(false);
  const startYRef = useRef(0);
  const startHeightRef = useRef(0);
  const draggingImageRef = useRef<HTMLImageElement | null>(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const editorRectRef = useRef<DOMRect | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const updateTimeoutRef = useRef<number | null>(null);
  
  const MAX_IMAGES = 3;
  const MIN_HEIGHT = 200;
  const MAX_HEIGHT = 1000;

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
      updateImageCount();
      attachImageEventListeners();
    }
  }, [value]);

  const updateImageCount = () => {
    if (editorRef.current) {
      const images = editorRef.current.querySelectorAll('img');
      setImageCount(images.length);
    }
  };

  const attachImageEventListeners = () => {
    if (editorRef.current) {
      const images = editorRef.current.querySelectorAll('img');
      images.forEach((img) => {
        // Verificar si ya está dentro de un contenedor
        const hasContainer = img.parentElement?.classList.contains('image-resize-container');
        
        // Asegurar que la imagen tenga los estilos correctos solo si no está en contenedor
        if (!img.className.includes('draggable-image')) {
          img.className = 'editor-image draggable-image';
          img.style.cursor = 'move';
          img.draggable = false;
          
          // Solo aplicar estilos de posicionamiento si no está en contenedor
          if (!hasContainer) {
            img.style.maxWidth = '300px';
            
            // Establecer float si no tiene
            if (!img.style.float && !img.dataset.float) {
              img.style.float = 'left';
              img.style.margin = '10px 20px 10px 0';
              img.dataset.float = 'left';
            }
          }
        }
        
        // Agregar event listeners si no los tiene
        img.removeEventListener('mousedown', handleImageMouseDown);
        img.addEventListener('mousedown', handleImageMouseDown);
        
        img.removeEventListener('click', handleImageClick);
        img.addEventListener('click', handleImageClick);
      });
    }
  };

  const handleImageClick = (e: Event) => {
    e.stopPropagation();
    selectImage(e.target as HTMLImageElement);
  };

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
      updateImageCount();
    }
  };

  const execCommand = (command: string, value: string | undefined = undefined) => {
    document.execCommand(command, false, value);
    handleInput(); // Actualizar el contenido después de ejecutar comando
    editorRef.current?.focus();
  };

  const alignText = (alignment: 'left' | 'center' | 'right') => {
    if (!editorRef.current) return;

    const selection = window.getSelection();
    
    // Intentar con execCommand primero
    const commandMap = {
      'left': 'justifyLeft',
      'center': 'justifyCenter',
      'right': 'justifyRight'
    };
    
    try {
      document.execCommand(commandMap[alignment], false, undefined);
    } catch (e) {
      console.error('execCommand failed:', e);
    }
    
    // Aplicar también con CSS para asegurar que funcione, especialmente con listas
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      let container = range.commonAncestorContainer;
      
      // Si es un nodo de texto, obtener su padre
      if (container.nodeType === Node.TEXT_NODE) {
        container = container.parentNode as Node;
      }
      
      // Buscar si estamos dentro de una lista
      let currentElement = container as HTMLElement;
      let listElement: HTMLElement | null = null;
      
      while (currentElement && currentElement !== editorRef.current) {
        if (currentElement.tagName === 'UL' || currentElement.tagName === 'OL') {
          listElement = currentElement;
          break;
        }
        currentElement = currentElement.parentElement as HTMLElement;
      }
      
      // Si encontramos una lista, aplicar alineación a la lista
      if (listElement) {
        listElement.style.textAlign = alignment;
        listElement.setAttribute('align', alignment);
      } else if (container instanceof HTMLElement && container !== editorRef.current) {
        // Si no es una lista, aplicar al elemento contenedor
        container.style.textAlign = alignment;
        
        // Si es un div o p, asegurar que se aplique
        if (container.tagName === 'DIV' || container.tagName === 'P') {
          container.style.display = 'block';
        }
      }
    }
    
    // Si no hay selección, aplicar al contenedor completo
    if (!selection || selection.rangeCount === 0) {
      editorRef.current.style.textAlign = alignment;
    }
    
    handleInput();
    editorRef.current.focus();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (imageCount >= MAX_IMAGES) {
      alert(`Máximo ${MAX_IMAGES} imágenes permitidas`);
      return;
    }

    const file = files[0];
    if (!file.type.startsWith('image/')) {
      alert('Por favor selecciona un archivo de imagen');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        const img = document.createElement('img');
        img.src = event.target.result as string;
        img.className = 'editor-image draggable-image';
        img.style.maxWidth = '300px';
        img.style.height = 'auto';
        img.style.position = 'absolute';
        img.style.left = '50px'; // Posición inicial
        img.style.top = '50px';
        img.style.zIndex = '10';
        img.style.cursor = 'move';
        img.contentEditable = 'false';
        img.draggable = false;
        img.dataset.positioning = 'absolute'; // Modo de posicionamiento libre
        
        // Agregar eventos de mouse para arrastre
        img.addEventListener('mousedown', handleImageMouseDown);
        img.addEventListener('click', (e) => {
          e.stopPropagation();
          selectImage(e.target as HTMLImageElement);
        });

        if (editorRef.current) {
          editorRef.current.appendChild(img);
          handleInput();
        }
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleImageMouseDown = (e: MouseEvent) => {
    // Si el clic es en un handle de redimensionamiento, no iniciar arrastre
    const target = e.target as HTMLElement;
    if (target.classList.contains('image-resize-handle')) {
      return; // Dejar que el handle maneje el evento
    }
    
    e.preventDefault();
    e.stopPropagation();
    
    // Si el target es el contenedor, buscar la imagen dentro
    let img: HTMLImageElement;
    if (target.classList.contains('image-resize-container')) {
      img = target.querySelector('img') as HTMLImageElement;
    } else {
      img = e.target as HTMLImageElement;
    }
    
    if (!img) return;
    
    setDraggingImage(img);
    draggingImageRef.current = img;
    setIsDragging(true);
    isDraggingRef.current = true;
    
    if (editorRef.current) {
      const editorRect = editorRef.current.getBoundingClientRect();
      editorRectRef.current = editorRect;
      
      // Verificar si la imagen está en un contenedor
      const container = img.parentElement;
      const isInContainer = container?.classList.contains('image-resize-container');
      
      // Usar el contenedor si existe, sino usar la imagen directamente
      const elementToMove = isInContainer ? container : img;
      const elementRect = elementToMove!.getBoundingClientRect();
      
      // Crear placeholder para mantener la altura del contenedor
      const placeholder = document.createElement('div');
      placeholder.style.width = `${elementRect.width}px`;
      placeholder.style.height = `${elementRect.height}px`;
      placeholder.style.display = elementToMove!.style.float === 'none' ? 'block' : 'inline-block';
      placeholder.style.float = elementToMove!.style.float || 'none';
      placeholder.style.margin = elementToMove!.style.margin;
      placeholder.className = 'drag-placeholder';
      placeholder.style.backgroundColor = 'rgba(59, 130, 246, 0.1)';
      placeholder.style.border = '2px dashed rgba(59, 130, 246, 0.5)';
      
      // Insertar placeholder antes del elemento
      elementToMove!.parentNode?.insertBefore(placeholder, elementToMove);
      setDragPlaceholder(placeholder);
      
      // Guardar el float actual antes de cambiar a absolute
      if (isInContainer) {
        container!.dataset.float = container!.style.float || 'none';
      } else {
        img.dataset.float = img.style.float || 'none';
      }
      
      // Optimizaciones para movimiento fluido (Canva/Miro style)
      elementToMove!.style.willChange = 'transform'; // Preparar GPU
      elementToMove!.style.pointerEvents = 'none'; // Evitar interferencias
      elementToMove!.style.position = 'absolute';
      elementToMove!.style.float = 'none';
      elementToMove!.style.zIndex = '1000';
      elementToMove!.style.left = `${elementRect.left - editorRect.left}px`;
      elementToMove!.style.top = `${elementRect.top - editorRect.top}px`;
      elementToMove!.style.opacity = '0.8';
      elementToMove!.style.transition = 'none'; // Remover transiciones
      
      // Calcular offset desde el punto donde se hizo clic
      const offset = {
        x: e.clientX - (elementRect.left - editorRect.left),
        y: e.clientY - (elementRect.top - editorRect.top)
      };
      setDragOffset(offset);
      dragOffsetRef.current = offset;
    }
    
    // Seleccionar la imagen
    selectImage(img);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDraggingRef.current || !draggingImageRef.current || !editorRectRef.current) return;
    
    e.preventDefault();
    
    // Cancelar frame anterior si existe
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    
    // Usar requestAnimationFrame para sincronizar con el refresh rate
    animationFrameRef.current = requestAnimationFrame(() => {
      const img = draggingImageRef.current;
      const editorRect = editorRectRef.current;
      if (!img || !editorRect) return;
      
      // Verificar si la imagen está en un contenedor
      const container = img.parentElement;
      const isInContainer = container?.classList.contains('image-resize-container');
      
      // Usar el contenedor si existe, sino usar la imagen directamente
      const elementToMove = isInContainer ? container : img;
      if (!elementToMove) return;
      
      // Calcular nueva posición relativa al editor
      let newX = e.clientX - editorRect.left - dragOffsetRef.current.x;
      let newY = e.clientY - editorRect.top - dragOffsetRef.current.y;
      
      // Limitar movimiento dentro del contenedor
      const elementRect = elementToMove.getBoundingClientRect();
      const maxX = editorRect.width - elementRect.width;
      const maxY = editorRect.height - elementRect.height;
      
      newX = Math.max(0, Math.min(newX, maxX));
      newY = Math.max(0, Math.min(newY, maxY));
      
      // Usar transform3d para forzar aceleración GPU (Canva/Miro style)
      elementToMove.style.transform = `translate3d(${newX}px, ${newY}px, 0)`;
      elementToMove.style.left = '0';
      elementToMove.style.top = '0';
      
      // Throttle: Actualizar el preview cada 50ms durante el arrastre
      if (updateTimeoutRef.current === null && editorRef.current) {
        updateTimeoutRef.current = window.setTimeout(() => {
          if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
          }
          updateTimeoutRef.current = null;
        }, 50);
      }
    });
  };

  const handleMouseUp = () => {
    if (isDraggingRef.current && draggingImageRef.current) {
      const img = draggingImageRef.current;
      
      // Cancelar cualquier animación pendiente
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      
      // Cancelar cualquier timeout pendiente
      if (updateTimeoutRef.current !== null) {
        clearTimeout(updateTimeoutRef.current);
        updateTimeoutRef.current = null;
      }
      
      setIsDragging(false);
      isDraggingRef.current = false;
      
      // Remover placeholder
      if (dragPlaceholder && dragPlaceholder.parentNode) {
        dragPlaceholder.remove();
        setDragPlaceholder(null);
      }
      
      // Verificar si la imagen está en un contenedor
      const container = img.parentElement;
      const isInContainer = container?.classList.contains('image-resize-container');
      
      // Usar el contenedor si existe, sino usar la imagen directamente
      const elementToMove = isInContainer ? container : img;
      
      if (elementToMove) {
        // Convertir transform3d a left/top para guardar la posición final
        const transform = elementToMove.style.transform;
        const match = transform.match(/translate3d\(([^,]+)px,\s*([^,]+)px/);
        if (match) {
          const finalX = parseFloat(match[1]);
          const finalY = parseFloat(match[2]);
          elementToMove.style.left = `${finalX}px`;
          elementToMove.style.top = `${finalY}px`;
          elementToMove.style.transform = '';
        }
        
        // Limpiar optimizaciones de arrastre
        elementToMove.style.willChange = 'auto';
        elementToMove.style.pointerEvents = 'auto';
        elementToMove.style.opacity = '1';
        elementToMove.style.zIndex = '10';
        
        // Guardar que este elemento está en modo de posicionamiento libre
        if (isInContainer) {
          (container as HTMLElement).dataset.positioning = 'absolute';
        } else {
          img.dataset.positioning = 'absolute';
        }
      }
      
      setDraggingImage(null);
      draggingImageRef.current = null;
      editorRectRef.current = null;
      handleInput(); // Guardar cambios finales
    }
  };

  // Agregar listeners de mouse al montar el componente
  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, draggingImage, dragOffset]);

  // Funciones para el resize handle
  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    isResizingRef.current = true;
    startYRef.current = e.clientY;
    startHeightRef.current = editorHeight;
    setIsResizing(true);
  };

  const handleResizeMove = (e: MouseEvent) => {
    if (!isResizingRef.current) return;
    
    const deltaY = e.clientY - startYRef.current;
    const newHeight = startHeightRef.current + deltaY;
    const clampedHeight = Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, newHeight));
    
    setEditorHeight(clampedHeight);
    
    // Notificar cambio de altura
    if (onHeightChange) {
      onHeightChange(clampedHeight);
    }
  };

  const handleResizeEnd = () => {
    isResizingRef.current = false;
    setIsResizing(false);
  };

  // Listeners para resize
  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleResizeMove);
      document.addEventListener('mouseup', handleResizeEnd);
      document.body.style.cursor = 'ns-resize';
      document.body.style.userSelect = 'none';
      
      return () => {
        document.removeEventListener('mousemove', handleResizeMove);
        document.removeEventListener('mouseup', handleResizeEnd);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      };
    }
  }, [isResizing, editorHeight]);

  const deselectImage = () => {
    editorRef.current?.querySelectorAll('.selected-image').forEach(el => {
      el.classList.remove('selected-image');
    });
  };

  const selectImage = (img: HTMLImageElement) => {
    // Remover selección anterior
    deselectImage();
    
    img.classList.add('selected-image');
    
    // Agregar handles de redimensionamiento si no los tiene
    addResizeHandles(img);
  };

  // Agregar handles de redimensionamiento a la imagen (versión simplificada)
  const addResizeHandles = (img: HTMLImageElement) => {
    // Verificar si ya está en un contenedor
    if (img.parentElement?.classList.contains('image-resize-container')) {
      return;
    }

    // Crear contenedor para handles
    const container = document.createElement('div');
    container.className = 'image-resize-container';
    container.style.position = 'relative';
    container.style.display = 'inline-block';
    container.style.boxSizing = 'border-box';
    // Eliminar maxWidth para permitir crecimiento
    container.style.maxWidth = '';

    // Guardar dimensiones actuales de la imagen
    const currentWidth = img.offsetWidth;
    const currentHeight = img.offsetHeight;

    // Envolver la imagen
    img.parentNode?.insertBefore(container, img);
    container.appendChild(img);

    // Establecer tamaño fijo a la imagen
    img.style.width = currentWidth + 'px';
    img.style.height = currentHeight + 'px';
    img.style.maxWidth = 'none';
    img.style.pointerEvents = 'auto';

    // Crear solo las 4 esquinas para simplificar
    const corners = ['se', 'sw', 'ne', 'nw'];

    corners.forEach(position => {
      const handle = document.createElement('div');
      handle.className = `image-resize-handle image-resize-handle-${position}`;
      handle.style.cursor = `${position}-resize`;

      handle.onmousedown = (e) => {
        e.preventDefault();
        e.stopPropagation();
        startResize(e, img, position);
      };

      container.appendChild(handle);
    });
  };

  // Iniciar redimensionamiento simplificado
  const startResize = (e: MouseEvent, img: HTMLImageElement, corner: string) => {
    console.log('🚀 Iniciando resize desde esquina:', corner);
    
    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = img.offsetWidth;
    const startHeight = img.offsetHeight;
    const aspectRatio = startWidth / startHeight;
    
    console.log('📏 Tamaño inicial:', startWidth, 'x', startHeight);
    
    setImageSizeDisplay({ width: startWidth, height: startHeight });
    
    const doResize = (e: MouseEvent) => {
      const deltaX = e.clientX - startX;
      const deltaY = e.clientY - startY;
      
      let newWidth = startWidth;
      let newHeight = startHeight;
      
      if (corner === 'se') {
        newWidth = Math.max(50, startWidth + deltaX);
        newHeight = Math.max(50, startHeight + deltaY);
      } else if (corner === 'sw') {
        newWidth = Math.max(50, startWidth - deltaX);
        newHeight = Math.max(50, startHeight + deltaY);
      } else if (corner === 'ne') {
        newWidth = Math.max(50, startWidth + deltaX);
        newHeight = Math.max(50, startHeight - deltaY);
      } else if (corner === 'nw') {
        newWidth = Math.max(50, startWidth - deltaX);
        newHeight = Math.max(50, startHeight - deltaY);
      }
      
      // Mantener proporción si se presiona Shift
      if (e.shiftKey) {
        newHeight = newWidth / aspectRatio;
      }
      
      img.style.width = newWidth + 'px';
      img.style.height = newHeight + 'px';
      
      setImageSizeDisplay({ width: Math.round(newWidth), height: Math.round(newHeight) });
    };
    
    const stopResize = () => {
      console.log('🛑 Resize finalizado');
      document.removeEventListener('mousemove', doResize);
      document.removeEventListener('mouseup', stopResize);
      setImageSizeDisplay(null);
      handleInput();
    };
    
    document.addEventListener('mousemove', doResize);
    document.addEventListener('mouseup', stopResize);
  };



  const alignImage = (alignment: 'left' | 'center' | 'right') => {
    const selectedImg = editorRef.current?.querySelector('.selected-image') as HTMLImageElement;
    if (selectedImg) {
      // Verificar si está dentro de un contenedor
      const container = selectedImg.parentElement;
      const isInContainer = container && container.classList.contains('image-resize-container');
      
      if (isInContainer && container) {
        // Aplicar estilos al contenedor
        container.style.position = 'static';
        container.style.left = '';
        container.style.top = '';
        container.style.zIndex = '';
        
        if (alignment === 'center') {
          container.style.float = 'none';
          container.style.display = 'block';
          container.style.margin = '10px auto';
        } else if (alignment === 'left') {
          container.style.float = 'left';
          container.style.display = 'inline-block';
          container.style.margin = '10px 20px 10px 0';
        } else {
          container.style.float = 'right';
          container.style.display = 'inline-block';
          container.style.margin = '10px 0 10px 20px';
        }
      } else {
        // Sin wrapper, aplicar directamente a la imagen
        selectedImg.style.position = 'static';
        selectedImg.style.left = '';
        selectedImg.style.top = '';
        selectedImg.style.zIndex = '';
        selectedImg.dataset.positioning = 'float';
        
        if (alignment === 'center') {
          selectedImg.style.float = 'none';
          selectedImg.style.display = 'block';
          selectedImg.style.margin = '10px auto';
          selectedImg.dataset.float = 'none';
        } else if (alignment === 'left') {
          selectedImg.style.float = 'left';
          selectedImg.style.display = '';
          selectedImg.style.margin = '10px 20px 10px 0';
          selectedImg.dataset.float = 'left';
        } else {
          selectedImg.style.float = 'right';
          selectedImg.style.display = '';
          selectedImg.style.margin = '10px 0 10px 20px';
          selectedImg.dataset.float = 'right';
        }
      }
      
      handleInput();
    }
  };

  const removeSelectedImage = () => {
    const selectedImg = editorRef.current?.querySelector('.selected-image') as HTMLImageElement;
    if (selectedImg) {
      // Si está dentro de un contenedor, remover el contenedor completo
      const container = selectedImg.parentElement;
      if (container && container.classList.contains('image-resize-container')) {
        container.remove();
      } else {
        selectedImg.remove();
      }
      handleInput();
    }
  };



  const changeFontSize = (size: string) => {
    execCommand('fontSize', size);
  };

  return (
    <div className="rich-text-editor">
      {/* Barra de herramientas */}
      <div className="editor-toolbar">
        {/* Formato de texto */}
        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => execCommand('bold')}
            className="toolbar-btn"
            title="Negrita (Ctrl+B)"
          >
            <strong>B</strong>
          </button>
          <button
            type="button"
            onClick={() => execCommand('italic')}
            className="toolbar-btn"
            title="Cursiva (Ctrl+I)"
          >
            <em>I</em>
          </button>
          <button
            type="button"
            onClick={() => execCommand('underline')}
            className="toolbar-btn"
            title="Subrayado (Ctrl+U)"
          >
            <u>U</u>
          </button>
        </div>

        {/* Tamaño de fuente */}
        <div className="toolbar-group">
          <select
            onChange={(e) => changeFontSize(e.target.value)}
            className="toolbar-select"
            defaultValue="3"
            title="Tamaño de texto"
          >
            <option value="1">Muy pequeño</option>
            <option value="2">Pequeño</option>
            <option value="3">Normal</option>
            <option value="4">Grande</option>
            <option value="5">Muy grande</option>
            <option value="6">Enorme</option>
          </select>
        </div>

        {/* Alineación de texto */}
        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => alignText('left')}
            className="toolbar-btn"
            title="Alinear a la izquierda"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M2 3h12v2H2V3zm0 4h8v2H2V7zm0 4h12v2H2v-2z"/>
            </svg>
          </button>
          <button
            type="button"
            onClick={() => alignText('center')}
            className="toolbar-btn"
            title="Centrar"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M4 3h8v2H4V3zm-2 4h12v2H2V7zm2 4h8v2H4v-2z"/>
            </svg>
          </button>
          <button
            type="button"
            onClick={() => alignText('right')}
            className="toolbar-btn"
            title="Alinear a la derecha"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M2 3h12v2H2V3zm4 4h8v2H6V7zm-4 4h12v2H2v-2z"/>
            </svg>
          </button>
        </div>

        {/* Listas */}
        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => execCommand('insertUnorderedList')}
            className="toolbar-btn"
            title="Lista con viñetas"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <circle cx="2" cy="3" r="1"/>
              <circle cx="2" cy="8" r="1"/>
              <circle cx="2" cy="13" r="1"/>
              <rect x="5" y="2" width="9" height="2"/>
              <rect x="5" y="7" width="9" height="2"/>
              <rect x="5" y="12" width="9" height="2"/>
            </svg>
          </button>
          <button
            type="button"
            onClick={() => execCommand('insertOrderedList')}
            className="toolbar-btn"
            title="Lista numerada"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <text x="0" y="5" fontSize="5">1.</text>
              <text x="0" y="10" fontSize="5">2.</text>
              <text x="0" y="15" fontSize="5">3.</text>
              <rect x="5" y="2" width="9" height="2"/>
              <rect x="5" y="7" width="9" height="2"/>
              <rect x="5" y="12" width="9" height="2"/>
            </svg>
          </button>
        </div>

        {/* Imágenes */}
        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="toolbar-btn"
            disabled={imageCount >= MAX_IMAGES}
            title={`Insertar imagen (${imageCount}/${MAX_IMAGES})`}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M2 2h12v12H2V2zm1 1v8l3-3 2 2 3-3 2 2V3H3zm1 10h8l-2-2-3 3-2-2-1 1z"/>
              <circle cx="5" cy="5" r="1"/>
            </svg>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            style={{ display: 'none' }}
          />
        </div>

        {/* Controles de imagen seleccionada */}
        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => alignImage('left')}
            className="toolbar-btn"
            title="Alinear imagen a la izquierda"
          >
            ← Img
          </button>
          <button
            type="button"
            onClick={() => alignImage('center')}
            className="toolbar-btn"
            title="Centrar imagen"
          >
            ↕ Img
          </button>
          <button
            type="button"
            onClick={() => alignImage('right')}
            className="toolbar-btn"
            title="Alinear imagen a la derecha"
          >
            Img →
          </button>
          <button
            type="button"
            onClick={removeSelectedImage}
            className="toolbar-btn toolbar-btn-danger"
            title="Eliminar imagen seleccionada"
          >
            🗑️
          </button>
        </div>

        {/* Limpiar formato */}
        <div className="toolbar-group">
          <button
            type="button"
            onClick={() => execCommand('removeFormat')}
            className="toolbar-btn"
            title="Limpiar formato"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M3 2h10v2H9v9H7V4H3V2z"/>
              <path d="M11 6l3 3-3 3" stroke="currentColor" fill="none"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Área de edición */}
      <div
        ref={editorRef}
        className="editor-content"
        style={{ height: `${editorHeight}px`, overflow: 'auto' }}
        contentEditable
        onInput={handleInput}
        onClick={(e) => {
          const target = e.target as HTMLElement;
          // Des-seleccionar imagen si se hace clic fuera de ella
          if (target.tagName !== 'IMG' && 
              !target.classList.contains('image-resize-handle') &&
              !target.classList.contains('resize-handle-wrapper')) {
            deselectImage();
          }
        }}
        data-placeholder={placeholder}
        suppressContentEditableWarning
      />

      {/* Resize Handle - Barra de arrastre */}
      <div 
        className="resize-handle"
        onMouseDown={handleResizeStart}
        title="Arrastra para ajustar la altura del editor"
      >
        <div className="resize-handle-bar">
          <svg width="40" height="20" viewBox="0 0 40 20" fill="none">
            <path 
              d="M8 8h24M8 12h24" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Contador de imágenes */}
      <div className="editor-footer">
        <span className="image-counter">
          Imágenes: {imageCount}/{MAX_IMAGES}
        </span>
        <span className="editor-hint">
          💡 Arrastra imágenes para posicionarlas. Usa los puntos azules para redimensionar
        </span>
      </div>

      {/* Display de tamaño de imagen durante redimensionamiento */}
      {imageSizeDisplay && (
        <div className="image-size-display">
          {imageSizeDisplay.width} × {imageSizeDisplay.height} px
        </div>
      )}
    </div>
  );
}
