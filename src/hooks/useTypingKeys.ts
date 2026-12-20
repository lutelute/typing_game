import { useEffect, useRef, useState } from 'react';
import { normalizeKeyboardInput } from '../engine/keyNormalizer';
import { soundEngine } from '../engine/sound';

/**
 * 物理キーボードの入力を うけとる。
 * iPad の Safari では、フォーカスの残ったボタンが スペースで 押されてしまうので、
 * はじまるときに フォーカスを はずし、capture で先に受けとる。
 */
export function useTypingKeys(
  enabled: boolean,
  onChar: (char: string) => void,
  onEscape?: () => void
): { imeOn: boolean } {
  const [imeOn, setImeOn] = useState(false);
  const handlers = useRef({ onChar, onEscape });
  handlers.current = { onChar, onEscape };

  useEffect(() => {
    if (!enabled) return;
    (document.activeElement as HTMLElement | null)?.blur?.();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handlers.current.onEscape?.();
        return;
      }
      const input = normalizeKeyboardInput(e);
      if (input.shouldPreventDefault) e.preventDefault();
      if (!input.char) return;
      soundEngine.unlock();
      setImeOn(input.imeDetected);
      handlers.current.onChar(input.char);
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [enabled]);

  return { imeOn };
}
