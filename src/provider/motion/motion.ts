import { useCallback, useState } from 'react';

export type MotionChoice = 'system' | 'on' | 'off';

const STORAGE_KEY = 'motion';

export const readMotion = (): MotionChoice => {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === 'on' || value === 'off') return value;
  } catch {
    /* storage unavailable */
  }
  return 'system';
};

export const applyMotion = (choice: MotionChoice) => {
  const root = document.documentElement;
  if (choice === 'system') root.removeAttribute('data-motion');
  else root.dataset.motion = choice;
};

export const useMotion = () => {
  const [motion, setMotionState] = useState<MotionChoice>(readMotion);

  const setMotion = useCallback((choice: MotionChoice) => {
    setMotionState(choice);
    applyMotion(choice);
    try {
      if (choice === 'system') localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      /* storage unavailable */
    }
  }, []);

  return { motion, setMotion };
};