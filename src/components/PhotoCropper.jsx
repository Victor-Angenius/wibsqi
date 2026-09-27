import React, { useRef, useState, useCallback, useEffect } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Check, X, Move, Loader2 } from 'lucide-react';
import './PhotoCropper.css';

export default function PhotoCropper({ imageSrc, onCropComplete, onCancel, cropSize = 280 }) {
  const containerRef = useRef(null);
  const hiddenImgRef = useRef(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [imgInfo, setImgInfo] = useState({ width: 0, height: 0, naturalWidth: 0, naturalHeight: 0 });
  const [isReady, setIsReady] = useState(false);

  // Reset and load image when imageSrc changes
  useEffect(() => {
    if (!imageSrc) return;
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setIsReady(false);
    setImgInfo({ width: 0, height: 0, naturalWidth: 0, naturalHeight: 0 });

    const img = new Image();
    img.onload = () => {
      const containerSize = cropSize;
      const scale = Math.max(containerSize / img.naturalWidth, containerSize / img.naturalHeight);
      const displayWidth = img.naturalWidth * scale;
      const displayHeight = img.naturalHeight * scale;
      setImgInfo({
        width: displayWidth,
        height: displayHeight,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight
      });
      hiddenImgRef.current = img;
      setIsReady(true);
    };
    img.onerror = () => {
      alert('Gagal memuat gambar');
      onCancel();
    };
    img.src = imageSrc;
  }, [imageSrc, cropSize, onCancel]);

  const handleWheel = useCallback((e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.05 : 0.05;
    setZoom((prev) => Math.min(Math.max(prev + delta, 1), 4));
  }, []);

  const handleMouseDown = useCallback((e) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  }, [pan]);

  const handleMouseMove = useCallback((e) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  }, [isDragging, dragStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleTouchStart = useCallback((e) => {
    const touch = e.touches[0];
    setIsDragging(true);
    setDragStart({ x: touch.clientX - pan.x, y: touch.clientY - pan.y });
  }, [pan]);

  const handleTouchMove = useCallback((e) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    setPan({
      x: touch.clientX - dragStart.x,
      y: touch.clientY - dragStart.y
    });
  }, [isDragging, dragStart]);

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Clamp pan values so image always fills the crop circle
  useEffect(() => {
    if (!isReady) return;
    const scaledW = imgInfo.width * zoom;
    const scaledH = imgInfo.height * zoom;
    const minX = (cropSize - scaledW) / 2;
    const maxX = (scaledW - cropSize) / 2;
    const minY = (cropSize - scaledH) / 2;
    const maxY = (scaledH - cropSize) / 2;

    setPan((prev) => ({
      x: scaledW <= cropSize ? 0 : Math.max(minX, Math.min(maxX, prev.x)),
      y: scaledH <= cropSize ? 0 : Math.max(minY, Math.min(maxY, prev.y))
    }));
  }, [zoom, imgInfo, cropSize, isReady]);

  const handleCrop = useCallback(() => {
    const img = hiddenImgRef.current;
    if (!img || !isReady) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const outputSize = 512;
    canvas.width = outputSize;
    canvas.height = outputSize;

    const scaleX = img.naturalWidth / imgInfo.width;
    const scaleY = img.naturalHeight / imgInfo.height;

    // Calculate source rectangle on original image
    const halfCrop = cropSize / 2;
    const scaledW = imgInfo.width * zoom;
    const scaledH = imgInfo.height * zoom;

    // pan=0, zoom=1 means image center aligns with crop center
    // offset from image center to crop center
    const offsetX = pan.x;
    const offsetY = pan.y;

    const sourceX = ((imgInfo.width - cropSize) / 2 + (imgInfo.width / 2) * (zoom - 1) - offsetX) * scaleX / zoom;
    const sourceY = ((imgInfo.height - cropSize) / 2 + (imgInfo.height / 2) * (zoom - 1) - offsetY) * scaleY / zoom;
    const sourceW = (cropSize / zoom) * scaleX;
    const sourceH = (cropSize / zoom) * scaleY;

    ctx.drawImage(img, sourceX, sourceY, sourceW, sourceH, 0, 0, outputSize, outputSize);
    onCropComplete(canvas.toDataURL('image/jpeg', 0.92));
  }, [imgInfo, pan, zoom, cropSize, onCropComplete, isReady]);

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const imageStyle = {
    width: imgInfo.width * zoom,
    height: imgInfo.height * zoom,
    transform: `translate(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px))`,
    cursor: isDragging ? 'grabbing' : 'grab',
    userSelect: 'none',
    WebkitUserSelect: 'none',
    touchAction: 'none'
  };

  return (
    <div className="photo-cropper-overlay">
      <div className="photo-cropper-content">
        <div className="photo-cropper-header">
          <h3>Sesuaikan Foto</h3>
          <button className="photo-cropper-close" onClick={onCancel}>
            <X size={20} />
          </button>
        </div>

        <div
          className="photo-cropper-stage"
          ref={containerRef}
          style={{ width: cropSize, height: cropSize }}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {isReady && imageSrc ? (
            <img
              src={imageSrc}
              alt="Crop preview"
              className="photo-cropper-image"
              style={imageStyle}
              draggable={false}
            />
          ) : (
            <div className="photo-cropper-loading">
              <Loader2 size={28} className="spin" />
            </div>
          )}
          <div className="photo-cropper-mask">
            <div className="photo-cropper-hole" style={{ width: cropSize, height: cropSize }}>
              <div className="photo-cropper-grid">
                <div className="grid-line grid-h" style={{ top: '33.33%' }} />
                <div className="grid-line grid-h" style={{ top: '66.66%' }} />
                <div className="grid-line grid-v" style={{ left: '33.33%' }} />
                <div className="grid-line grid-v" style={{ left: '66.66%' }} />
              </div>
            </div>
          </div>
        </div>

        <div className="photo-cropper-hint">
          <Move size={14} />
          <span>Geser & zoom untuk menyesuaikan</span>
        </div>

        <div className="photo-cropper-controls">
          <button
            className="crop-ctrl-btn"
            onClick={() => setZoom((z) => Math.max(1, z - 0.15))}
            disabled={!isReady || zoom <= 1}
          >
            <ZoomOut size={18} />
          </button>

          <div className="crop-zoom-track">
            <input
              type="range"
              min="1"
              max="4"
              step="0.01"
              value={zoom}
              disabled={!isReady}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
            />
          </div>

          <button
            className="crop-ctrl-btn"
            onClick={() => setZoom((z) => Math.min(4, z + 0.15))}
            disabled={!isReady || zoom >= 4}
          >
            <ZoomIn size={18} />
          </button>

          <button className="crop-ctrl-btn reset" onClick={handleReset} title="Reset" disabled={!isReady}>
            <RotateCcw size={18} />
          </button>
        </div>

        <div className="photo-cropper-actions">
          <button className="crop-cancel-btn" onClick={onCancel}>
            Batal
          </button>
          <button className="crop-apply-btn" onClick={handleCrop} disabled={!isReady}>
            <Check size={18} />
            <span>Terapkan</span>
          </button>
        </div>
      </div>
    </div>
  );
}

