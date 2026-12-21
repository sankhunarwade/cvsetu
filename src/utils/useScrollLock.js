import { useEffect } from 'react';

let activeLocks = 0;
let savedHtmlOverflow = '';
let savedHtmlOverscroll = '';

export function useScrollLock(locked) {
  useEffect(() => {
    if (!locked) return;
    if (activeLocks === 0) {
      savedHtmlOverflow = document.documentElement.style.overflow;
      savedHtmlOverscroll = document.documentElement.style.overscrollBehavior;
      document.documentElement.style.overflow = 'hidden';
      document.documentElement.style.overscrollBehavior = 'none';
    }
    activeLocks += 1;
    return () => {
      activeLocks = Math.max(0, activeLocks - 1);
      if (activeLocks === 0) {
        document.documentElement.style.overflow = savedHtmlOverflow;
        document.documentElement.style.overscrollBehavior = savedHtmlOverscroll;
      }
    };
  }, [locked]);
}
