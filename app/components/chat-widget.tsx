"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { ChatPanel } from "./chat-panel";

interface ChatWidgetProps {
  open: boolean;
  onToggle: () => void;
}

interface Position {
  x: number;
  y: number;
}

interface Size {
  width: number;
  height: number;
}

export function ChatWidget({ open, onToggle }: ChatWidgetProps) {
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });
  const [size, setSize] = useState<Size>({ width: 400, height: 600 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const dragRef = useRef<{ startX: number; startY: number; startPosX: number; startPosY: number }>({ startX: 0, startY: 0, startPosX: 0, startPosY: 0 });
  const resizeRef = useRef<{ startX: number; startY: number; startW: number; startH: number }>({ startX: 0, startY: 0, startW: 0, startH: 0 });

  // Initialize position on first open
  useEffect(() => {
    if (open && !initialized) {
      setPosition({
        x: window.innerWidth - size.width - 16,
        y: window.innerHeight - size.height - 80,
      });
      setInitialized(true);
    }
  }, [open, initialized, size.width, size.height]);

  // Drag handlers
  const onDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startPosX: position.x,
      startPosY: position.y,
    };
  }, [position]);

  useEffect(() => {
    if (!isDragging) return;

    const onMove = (e: MouseEvent) => {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      setPosition({
        x: Math.max(0, Math.min(window.innerWidth - size.width, dragRef.current.startPosX + dx)),
        y: Math.max(0, Math.min(window.innerHeight - size.height, dragRef.current.startPosY + dy)),
      });
    };

    const onUp = () => setIsDragging(false);

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
  }, [isDragging, size]);

  // Resize handlers
  const onResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startW: size.width,
      startH: size.height,
    };
  }, [size]);

  useEffect(() => {
    if (!isResizing) return;

    const onMove = (e: MouseEvent) => {
      const dx = resizeRef.current.startX - e.clientX;
      const dy = resizeRef.current.startY - e.clientY;
      const newW = Math.max(320, Math.min(700, resizeRef.current.startW + dx));
      const newH = Math.max(400, Math.min(800, resizeRef.current.startH + dy));
      setSize({ width: newW, height: newH });
      // Adjust position to keep bottom-right corner anchored
      setPosition((prev) => ({
        x: prev.x - (newW - size.width),
        y: prev.y - (newH - size.height),
      }));
    };

    const onUp = () => setIsResizing(false);

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
  }, [isResizing, size]);

  return (
    <>
      {/* Floating chat window */}
      {open && (
        <div
          className="fixed bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden z-50 animate-in"
          style={{
            left: position.x,
            top: position.y,
            width: size.width,
            height: size.height,
          }}
        >
          {/* Resize handle (top-left corner) */}
          <div
            onMouseDown={onResizeStart}
            className="absolute top-0 left-0 w-4 h-4 cursor-nw-resize z-10"
          />

          {/* Header (draggable) */}
          <div
            onMouseDown={onDragStart}
            className={`flex items-center justify-between px-4 py-2.5 border-b border-gray-100 bg-gradient-to-r from-orange-50 to-amber-50 cursor-move select-none ${isDragging ? "opacity-80" : ""}`}
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">🧋</span>
              <span className="font-semibold text-sm text-gray-800">奶茶点单助手</span>
            </div>
            <div className="flex items-center gap-1">
              {/* Minimize */}
              <button
                onClick={onToggle}
                className="w-6 h-6 rounded hover:bg-white/60 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {/* Close */}
              <button
                onClick={onToggle}
                className="w-6 h-6 rounded hover:bg-red-50 flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Chat content */}
          <ChatPanel onStepChange={() => {}} />

          {/* Resize indicator */}
          <div className="absolute bottom-1 right-1 text-gray-300 pointer-events-none">
            <svg className="w-3 h-3" viewBox="0 0 6 6">
              <circle cx="5" cy="1" r="0.7" fill="currentColor" />
              <circle cx="5" cy="3.5" r="0.7" fill="currentColor" />
              <circle cx="2.5" cy="3.5" r="0.7" fill="currentColor" />
              <circle cx="5" cy="5.5" r="0.7" fill="currentColor" />
              <circle cx="2.5" cy="5.5" r="0.7" fill="currentColor" />
              <circle cx="0" cy="5.5" r="0.7" fill="currentColor" />
            </svg>
          </div>
        </div>
      )}

      {/* Floating toggle button */}
      <button
        onClick={onToggle}
        className={`fixed bottom-4 right-4 w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all z-50 ${
          open
            ? "bg-gray-600 hover:bg-gray-700 scale-90"
            : "bg-orange-500 hover:bg-orange-600 hover:scale-110 shadow-orange-200"
        }`}
      >
        {open ? (
          <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <span className="text-2xl">🧋</span>
        )}
      </button>
    </>
  );
}
