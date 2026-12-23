import { useEffect, useState } from 'react';
import styled from 'styled-components';

// Up, up, down, down, left, right, left, right, B, A
const CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

// Hidden extras. Nothing here is announced anywhere on the site.
export const EasterEggs = () => {
  const [crashed, setCrashed] = useState(false);

  useEffect(() => {
    let position = 0;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      position = key === CODE[position] ? position + 1 : key === CODE[0] ? 1 : 0;
      if (position === CODE.length) {
        position = 0;
        setCrashed(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!crashed) return;
    // Any key brings the desktop back, as the screen promises.
    const dismiss = (event: Event) => { event.preventDefault(); event.stopPropagation(); setCrashed(false); };
    const timer = setTimeout(() => {
      window.addEventListener('keydown', dismiss, true);
      window.addEventListener('pointerdown', dismiss, true);
    }, 400);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', dismiss, true);
      window.removeEventListener('pointerdown', dismiss, true);
    };
  }, [crashed]);

  if (!crashed) return null;
  return (
    <BlueScreen role="alertdialog" aria-label="Windows">
      <div>
        <Title>Windows</Title>
        <p>A fatal exception 0E has occurred at 0028:C0011E36 in VXD KONAMI(01) + 00001995. The current application will be terminated.</p>
        <p>*&nbsp; Press any key to terminate the current application.</p>
        <p>*&nbsp; Press CTRL+ALT+DEL again to restart your computer. You will lose 30 extra lives in all applications.</p>
        <Center>Press any key to continue <Cursor>_</Cursor></Center>
      </div>
    </BlueScreen>
  );
};

const BlueScreen = styled.div`
  position: fixed;
  inset: 0;
  z-index: 100000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: #0000aa;
  color: #fff;
  font-family: 'Lucida Console', 'Courier New', monospace;
  font-size: clamp(12px, 2.2vw, 18px);
  line-height: 1.5;
  cursor: none;

  > div { max-width: 46em; }
  p { margin: 0 0 1.2em; }
`;

const Title = styled.div`
  width: fit-content;
  margin: 0 auto 1.6em;
  padding: 0 0.6em;
  background: #aaaaaa;
  color: #0000aa;
`;

const Center = styled.p`
  text-align: center;
`;

const Cursor = styled.span`
  animation: blink-cursor 1s steps(1) infinite;

  @keyframes blink-cursor {
    50% { visibility: hidden; }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;
