'use client';

import React, { useRef, useState, useEffect } from 'react';
import { RefreshCw, X, Check, Pencil, ShieldAlert } from 'lucide-react';

interface SignatureCanvasProps {
  onChange: (base64Data: string) => void;
}

export default function ClientSignatureCanvas({ onChange }: SignatureCanvasProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [previewData, setPreviewData] = useState('');
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Initialize canvas coordinates and settings when modal opens
  useEffect(() => {
    if (!isOpen) return;

    // Small delay to allow the modal DOM and canvas element to mount
    const timer = setTimeout(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      // Set white background explicitly so exported PNG is not transparent
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Signature blue ink writer
      ctx.strokeStyle = '#1d4ed8'; // royal blue ink
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }, 100);

    return () => clearTimeout(timer);
  }, [isOpen]);

  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    
    if ('touches' in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (e.cancelable) e.preventDefault();
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    if (e.cancelable) e.preventDefault();

    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasDrawn(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasDrawn) return;

    const dataUrl = canvas.toDataURL('image/png');
    setPreviewData(dataUrl);
    onChange(dataUrl);
    setIsOpen(false);
  };

  return (
    <div className="w-full flex flex-col gap-2">
      <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Authorized Signature</label>
      
      {/* Collapsed view / Trigger button */}
      {!previewData ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="w-full h-32 border-2 border-dashed border-border rounded-2xl bg-card hover:bg-secondary/40 hover:border-primary/50 transition-all flex flex-col items-center justify-center gap-2 group cursor-pointer"
        >
          <div className="p-3 rounded-full bg-primary/10 text-primary group-hover:scale-110 transition-transform">
            <Pencil size={20} />
          </div>
          <span className="text-xs font-semibold text-foreground">Click to Open Signature Pad</span>
          <span className="text-[10px] text-muted-foreground">Requires screen touch or mouse drawing</span>
        </button>
      ) : (
        <div className="w-full flex flex-col gap-2">
          <div className="relative border border-border rounded-2xl bg-white h-32 w-full overflow-hidden flex items-center justify-center p-4">
            {/* Displaying saved signature on white background */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewData} alt="Client Signature" className="max-h-full max-w-full object-contain" />
            
            <button
              type="button"
              onClick={() => {
                setPreviewData('');
                onChange('');
              }}
              className="absolute top-2 right-2 p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition-colors"
              title="Remove Signature"
            >
              <X size={14} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setHasDrawn(false);
              setIsOpen(true);
            }}
            className="w-full py-2 border border-border hover:bg-secondary rounded-xl text-xs font-semibold transition-colors text-foreground"
          >
            Re-draw Signature
          </button>
        </div>
      )}

      {/* Full-Screen Signature Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-stone-900 border border-stone-850 w-full max-w-4xl h-[85vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-zoom-in relative">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-stone-800 bg-stone-950 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <Pencil size={16} className="text-primary" />
                <span className="font-extrabold text-white text-sm uppercase tracking-wider">Client Signature Plate</span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-stone-400 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Drawing Area (Full height center) */}
            <div className="flex-1 bg-stone-950 p-4 md:p-8 flex flex-col justify-center items-center min-h-0 relative">
              <div className="w-full h-full relative rounded-2xl border-4 border-stone-850 bg-white overflow-hidden shadow-inner flex">
                <canvas
                  ref={canvasRef}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="absolute inset-0 w-full h-full cursor-crosshair touch-none bg-white"
                />
                {!hasDrawn && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-slate-400/50 p-6 text-center select-none">
                    <span className="text-sm font-semibold tracking-wider">DRAW YOUR SIGNATURE HERE</span>
                    <span className="text-[10px] mt-1 uppercase">Touch screen or drag mouse. Blue ink writer configured.</span>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Controls Footer */}
            <div className="px-6 py-4 border-t border-stone-800 bg-stone-950 flex flex-col sm:flex-row justify-between items-center gap-4 shrink-0">
              <span className="text-[10px] text-stone-400 flex items-center gap-1.5">
                <ShieldAlert size={12} className="text-primary" /> Standard secure e-signature validation guidelines apply
              </span>
              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-800 text-stone-300 hover:bg-stone-900 transition-colors text-xs font-semibold"
                >
                  <RefreshCw size={13} />
                  Clear Plate
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-stone-800 text-stone-400 hover:bg-stone-900 transition-colors text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!hasDrawn}
                  className="flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-40 text-xs font-semibold"
                >
                  <Check size={14} />
                  Apply Signature
                </button>
              </div>
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
}
