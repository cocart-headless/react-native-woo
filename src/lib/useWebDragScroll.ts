import { useMemo, useRef } from 'react';
import { Platform } from 'react-native';

// Touch drag scrolls a horizontal ScrollView natively on iOS/Android and via
// the browser's default touch handling on web — no extra code needed there.
// A mouse click-and-drag, however, does NOT scroll an overflow-x container
// by default in any browser (only wheel/scrollbar/touch do), so on web a
// horizontal category row is otherwise only scrollable by wheel. This hook
// adds click-and-drag scrolling for that case; it's a no-op on native.
//
// Three things fought this working, in order of discovery:
//  1. The element nativewind/react-native-web forwards via ref is NOT
//     reliably the actual `overflow-x: auto` element — it can be an inner
//     wrapper a couple of levels below it. Fixed by walking up parentElement
//     until finding one with `overflowX: auto` and `scrollWidth >
//     clientWidth`.
//  2. A plain onMouseMove bound to the row element stops firing the moment
//     the cursor exits that element's bounds mid-drag (near-instant on a
//     real drag), so the listener has to live on `window` for the drag's
//     duration instead.
//  3. The drag starts on a child Pressable (a category pill). Without
//     preventDefault() on pointerdown, the browser's default text-selection
//     drag behavior takes over the gesture after the first couple of move
//     events and window stops receiving pointermove entirely. Also release
//     any implicit pointer capture react-native-web's press responder puts
//     on the pill, or the same thing happens.
export function useWebDragScroll() {
  const nodeRef = useRef<HTMLElement | null>(null);
  const dragState = useRef<{ startX: number; startScrollLeft: number } | null>(null);

  return useMemo(() => {
    if (Platform.OS !== 'web') {
      return { ref: () => {}, webDragHandlers: {} };
    }

    const ref = (instance: unknown) => {
      const start =
        typeof HTMLElement !== 'undefined' && instance instanceof HTMLElement ? instance : null;
      let el: HTMLElement | null = start;
      for (let i = 0; i < 6 && el; i++) {
        if (getComputedStyle(el).overflowX === 'auto' && el.scrollWidth > el.clientWidth) {
          nodeRef.current = el;
          return;
        }
        el = el.parentElement;
      }
      nodeRef.current = start;
    };

    const stopDragging = () => {
      dragState.current = null;
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', stopDragging);
    };

    function onWindowPointerMove(e: PointerEvent) {
      if (!dragState.current || !nodeRef.current) return;
      nodeRef.current.scrollLeft = dragState.current.startScrollLeft - (e.clientX - dragState.current.startX);
    }

    // Typed loosely: this handler only ever runs on web (react-native-web
    // forwards the real DOM PointerEvent here), but RN core's own
    // `onPointerDown` type declares its NativeSyntheticEvent shape instead.
    const webDragHandlers = {
      onPointerDown: (e: PointerEvent) => {
        if (!nodeRef.current) return;
        e.preventDefault();
        (e.target as Element | null)?.releasePointerCapture?.(e.pointerId);
        dragState.current = { startX: e.clientX, startScrollLeft: nodeRef.current.scrollLeft };
        window.addEventListener('pointermove', onWindowPointerMove);
        window.addEventListener('pointerup', stopDragging);
      },
    } as Record<string, (e: never) => void>;

    return { ref, webDragHandlers };
  }, []);
}
