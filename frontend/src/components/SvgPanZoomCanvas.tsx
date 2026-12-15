import { Maximize2, Minus, Plus } from 'lucide-react';
import {
  PointerEvent,
  ReactNode,
  useCallback,
  useRef,
  useState,
  WheelEvent,
} from 'react';

interface SvgPanZoomCanvasProps {
  viewBoxWidth: number;
  viewBoxHeight: number;
  ariaLabel: string;
  children: ReactNode;
  overlayTopLeft?: ReactNode;
  overlayBottomLeft?: ReactNode;
}

export function SvgPanZoomCanvas({
  viewBoxWidth,
  viewBoxHeight,
  ariaLabel,
  children,
  overlayTopLeft,
  overlayBottomLeft,
}: SvgPanZoomCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({
    dragging: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  const clampScale = (s: number) => Math.min(2.8, Math.max(0.7, s));

  const zoomIn = () => setScale((s) => clampScale(Number((s + 0.25).toFixed(2))));
  const zoomOut = () => setScale((s) => clampScale(Number((s - 0.25).toFixed(2))));
  const resetView = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.14 : -0.14;
    setScale((s) => clampScale(Number((s + delta).toFixed(2))));
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    // Ignore drag start if user clicked an interactive SVG button/room
    const target = e.target as HTMLElement;
    if (target.closest('[data-interactive="true"]') || target.closest('button')) {
      return;
    }
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: offset.x,
      originY: offset.y,
    };
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset({
      x: dragRef.current.originX + dx,
      y: dragRef.current.originY + dy,
    });
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (dragRef.current.dragging) {
      dragRef.current.dragging = false;
      try {
        (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if not captured
      }
    }
  };

  return (
    <div
      ref={containerRef}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="relative h-full w-full select-none overflow-hidden rounded-xl border border-[#E4E2DC] bg-[#F2F0E8] touch-none cursor-grab active:cursor-grabbing"
    >
      {overlayTopLeft && (
        <div className="pointer-events-none absolute left-3 top-3 z-20 flex flex-col gap-2">
          <div className="pointer-events-auto">{overlayTopLeft}</div>
        </div>
      )}

      {/* Zoom & Reset Floating Controls */}
      <div className="absolute right-3 top-3 z-20 flex flex-col gap-1.5 rounded-xl border border-[#E2E8F0] bg-white/95 p-1 shadow-md backdrop-blur">
        <button
          type="button"
          onClick={zoomIn}
          aria-label="Zoom in"
          title="Zoom in"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#0F172A] hover:bg-slate-100"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={zoomOut}
          aria-label="Zoom out"
          title="Zoom out"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#0F172A] hover:bg-slate-100"
        >
          <Minus className="h-4 w-4" />
        </button>
        <div className="mx-1 h-px bg-[#E2E8F0]" />
        <button
          type="button"
          onClick={resetView}
          aria-label="Reset map view"
          title="Reset view"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>

      {overlayBottomLeft && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-20">
          <div className="pointer-events-auto">{overlayBottomLeft}</div>
        </div>
      )}

      <div
        className="flex h-full w-full items-center justify-center transition-transform duration-75 ease-out"
        style={{
          transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        <svg
          viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
          role="img"
          aria-label={ariaLabel}
          className="h-full w-full max-h-full max-w-full"
        >
          {children}
        </svg>
      </div>
    </div>
  );
}
