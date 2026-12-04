import { useEffect, useState } from 'react';

const DESKTOP_POINTER_QUERY = '(hover: hover) and (pointer: fine)';

const getInitialValue = () => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }

  return window.matchMedia(DESKTOP_POINTER_QUERY).matches;
};

/**
 * Returns true when the primary input device supports hover with a fine pointer
 * (desktop mouse/trackpad), and false on touch-primary devices (phones/tablets).
 */
export const useIsDesktopPointer = () => {
  const [isDesktopPointer, setIsDesktopPointer] = useState(getInitialValue);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const mediaQueryList = window.matchMedia(DESKTOP_POINTER_QUERY);
    const handleChange = (event: MediaQueryListEvent) => {
      setIsDesktopPointer(event.matches);
    };

    setIsDesktopPointer(mediaQueryList.matches);
    mediaQueryList.addEventListener('change', handleChange);

    return () => {
      mediaQueryList.removeEventListener('change', handleChange);
    };
  }, []);

  return isDesktopPointer;
};
