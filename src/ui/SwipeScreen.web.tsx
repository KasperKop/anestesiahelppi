import { useEffect, useRef, type ReactElement } from 'react';
import { router } from 'expo-router';
import { swipeTarget, type TabPath } from './tabSwipe';

type Start = { id: number; x: number; y: number; time: number };
const editing =
  'input, textarea, select, [contenteditable="true"], [role="slider"]';

export function SwipeScreen({
  path,
  disabled = false,
  onSwipeBack,
  children,
}: {
  path: TabPath;
  disabled?: boolean;
  onSwipeBack?: () => void;
  children: ReactElement;
}) {
  const start = useRef<Start | null>(null);
  const suppressClick = useRef(false);
  const surface = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = surface.current;
    if (!node || disabled) return;
    // Keep a horizontal fling from consuming the next tap on the tab bar.
    function onMove(e: TouchEvent) {
      const from = start.current;
      if (!from || !e.cancelable || e.touches.length !== 1) return;
      const dx = Math.abs(e.touches[0].clientX - from.x);
      const dy = Math.abs(e.touches[0].clientY - from.y);
      if (dx > 8 && dx > 1.7 * dy) e.preventDefault();
    }
    node.addEventListener('touchmove', onMove, { passive: false });
    return () => node.removeEventListener('touchmove', onMove);
  }, [disabled]);
  return (
    <div
      ref={surface}
      style={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
        minWidth: 0,
        touchAction: 'pan-y pinch-zoom',
      }}
      onPointerDownCapture={(e) => {
        start.current = null;
        suppressClick.current = false;
        if (
          disabled ||
          !e.isPrimary ||
          e.button !== 0 ||
          (e.target instanceof Element && e.target.closest(editing)) ||
          (!onSwipeBack && document.activeElement?.matches(editing))
        )
          return;
        start.current = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          time: e.timeStamp,
        };
      }}
      onPointerMoveCapture={(e) => {
        const from = start.current;
        if (!from || e.pointerId !== from.id) return;
        const dx = Math.abs(e.clientX - from.x);
        const dy = Math.abs(e.clientY - from.y);
        if (dy > 12 && dy >= dx) start.current = null;
        else if (dx > 16 && dx > dy * 1.7) suppressClick.current = true;
      }}
      onPointerCancelCapture={() => {
        start.current = null;
      }}
      onPointerUpCapture={(e) => {
        const from = start.current;
        start.current = null;
        if (disabled || !from || from.id !== e.pointerId) return;
        const dx = e.clientX - from.x;
        const speed = (1000 * dx) / Math.max(1, e.timeStamp - from.time);
        const target = swipeTarget(
          onSwipeBack ? 'home-panel' : path,
          dx,
          e.clientY - from.y,
          speed,
          e.currentTarget.clientWidth,
        );
        if (target) {
          suppressClick.current = true;
          if (onSwipeBack) onSwipeBack();
          else router.navigate(target);
        }
      }}
      onClickCapture={(e) => {
        if (suppressClick.current && e.detail > 0) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
    >
      {children}
    </div>
  );
}
