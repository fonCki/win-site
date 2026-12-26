import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';

import { DIALOG_EVENT as EVENT, type DialogRequest } from './dialogBus';

// What the Run box understands. The typed text is only ever compared with
// this list; it is never used as an address or as markup.
const RUN_TARGETS: Record<string, { app?: [string, string]; url?: string }> = {
  icq: { app: ['icq', 'ICQ'] },
  chat: { app: ['icq', 'ICQ'] },
  iexplore: { app: ['homepage', "Fonchi's Homepage"] },
  homepage: { app: ['homepage', "Fonchi's Homepage"] },
  internet: { app: ['homepage', "Fonchi's Homepage"] },
  cv: { app: ['cv-doc', 'CV.doc'] },
  'cv.doc': { app: ['cv-doc', 'CV.doc'] },
  winmine: { app: ['minesweeper', 'Minesweeper'] },
  minesweeper: { app: ['minesweeper', 'Minesweeper'] },
  explorer: { app: ['my-computer', 'My Computer'] },
  mycomputer: { app: ['my-computer', 'My Computer'] },
  command: { url: 'https://alfonso.ridao.ar' },
  cmd: { url: 'https://alfonso.ridao.ar' },
  terminal: { url: 'https://alfonso.ridao.ar' },
};

// A few things people try. Each one only shows a message.
const RUN_REPLIES: Record<string, { title: string; text: string; icon?: 'error' | 'info' }> = {
  'format c:': { title: 'Format - (C:)', text: 'Windows cannot format this drive. Alfonso still needs it. Quit any programs that are using the drive, and reconsider.' },
  'del *.*': { title: 'Confirm File Delete', text: 'Are you sure? No. No, you are not.' },
  doom: { title: 'DOOM', text: 'This program requires 4 MB of RAM and a Sound Blaster. Try Minesweeper instead.' },
  xyzzy: { title: 'xyzzy', icon: 'info', text: 'Nothing happens. (Try it inside Minesweeper.)' },
  clippy: { title: 'Office Assistant', icon: 'info', text: 'It looks like you are looking for me. I am in the Recycle Bin.' },
  hello: { title: 'Hello', icon: 'info', text: 'Hello! If you want to talk, Alfonso is on ICQ.' },
  sudo: { title: 'sudo', text: 'Bad command or file name. This is not that kind of computer.' },
  regedit: { title: 'Registry Editor', text: 'Registry editing has been disabled by your administrator. (That is Alfonso.)' },
  '42': { title: '42', icon: 'info', text: 'The answer. Now, what was the question?' },
};

interface DialogHostProps {
  onOpenApp: (id: string, title: string) => void;
}

export const DialogHost = ({ onOpenApp }: DialogHostProps) => {
  const [request, setRequest] = useState<DialogRequest | null>(null);
  const [command, setCommand] = useState('');
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handle = (event: Event) => {
      setCommand('');
      setRequest((event as CustomEvent<DialogRequest>).detail);
    };
    window.addEventListener(EVENT, handle);
    return () => window.removeEventListener(EVENT, handle);
  }, []);

  useEffect(() => {
    if (request) boxRef.current?.querySelector<HTMLElement>('input, button[data-default]')?.focus();
  }, [request]);

  if (!request) return null;
  const close = () => setRequest(null);

  const run = () => {
    const typed = command.trim().toLowerCase().replace(/\.exe$/, '');
    if (!typed) return;
    const target = RUN_TARGETS[typed];
    if (target?.app) { onOpenApp(target.app[0], target.app[1]); close(); return; }
    if (target?.url) { window.location.assign(target.url); return; }
    if (typed === 'winver' || typed === 'about') { setRequest({ kind: 'about' }); return; }
    const reply = Object.prototype.hasOwnProperty.call(RUN_REPLIES, typed) ? RUN_REPLIES[typed] : null;
    if (reply) { setRequest({ kind: 'message', icon: 'error', ...reply }); return; }
    setRequest({
      kind: 'message', icon: 'error', title: command.trim().slice(0, 40),
      text: `Cannot find the file '${command.trim().slice(0, 60)}' (or one of its components). Make sure the path and filename are correct and that all required libraries are available.`,
    });
  };

  const title = request.kind === 'message' ? request.title : request.kind === 'about' ? 'About Windows 95' : 'Run';

  return (
    <Overlay onClick={e => e.stopPropagation()} onPointerDown={e => e.stopPropagation()}>
      <Box
        ref={boxRef}
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        onKeyDown={e => { if (e.key === 'Escape') close(); }}
      >
        <BoxTitle>
          <span>{title}</span>
          <BoxClose aria-label="Close dialog" onClick={close}>×</BoxClose>
        </BoxTitle>

        {request.kind === 'message' && (
          <>
            <BoxBody>
              <BoxIcon src={request.icon === 'error' ? '/icons/msg-error.png' : '/icons/msg-info.png'} alt="" />
              <p>{request.text}</p>
            </BoxBody>
            <BoxButtons><BoxButton data-default onClick={close}>OK</BoxButton></BoxButtons>
          </>
        )}

        {request.kind === 'about' && (
          <>
            <BoxBody>
              <BoxIcon src="/icons/start.png" alt="" />
              <div>
                <p><strong>Windows 95 portfolio</strong></p>
                <p>A retro desktop by Alfonso Ridao. Double-click the icons, chat on ICQ, read the CV or type a name into Start → Run.</p>
                <p>This site keeps a record of visits, clicks and chat messages, together with your IP address, so Alfonso can see how it is used.</p>
              </div>
            </BoxBody>
            <BoxButtons><BoxButton data-default onClick={close}>OK</BoxButton></BoxButtons>
          </>
        )}

        {request.kind === 'run' && (
          <form onSubmit={e => { e.preventDefault(); run(); }}>
            <BoxBody>
              <BoxIcon src="/icons/sm-run.png" alt="" />
              <div>
                <p>Type the name of a program, and Windows will open it for you. Try <em>icq</em>, <em>iexplore</em>, <em>cv</em>, <em>winmine</em> or <em>command</em>.</p>
                <RunRow>
                  <label htmlFor="run-command">Open:</label>
                  <RunInput id="run-command" value={command} maxLength={60} autoComplete="off" spellCheck={false} onChange={e => setCommand(e.target.value)} />
                </RunRow>
              </div>
            </BoxBody>
            <BoxButtons>
              <BoxButton type="submit">OK</BoxButton>
              <BoxButton type="button" onClick={close}>Cancel</BoxButton>
            </BoxButtons>
          </form>
        )}
      </Box>
    </Overlay>
  );
};

const Overlay = styled.div`
  position: fixed;
  inset: 0 0 30px 0;
  z-index: 100000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
`;

const Box = styled.div`
  width: min(360px, 100%);
  background: #c0c0c0;
  border: 2px solid;
  border-color: #fff #404040 #404040 #fff;
  box-shadow: 1px 1px 0 #000;
  font-family: 'MS Sans Serif', Tahoma, sans-serif;
  font-size: 12px;
  color: #000;
`;

const BoxTitle = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 3px 4px 3px 6px;
  background: #000080;
  color: #fff;
  font-weight: bold;

  span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;

const BoxClose = styled.button`
  width: 18px;
  height: 16px;
  flex-shrink: 0;
  padding: 0;
  line-height: 1;
  font-size: 12px;
  background: #c0c0c0;
  border: 2px solid;
  border-color: #fff #404040 #404040 #fff;
  cursor: pointer;
`;

const BoxBody = styled.div`
  display: flex;
  gap: 12px;
  padding: 14px 12px 8px;
  line-height: 1.4;

  p { margin: 0 0 8px; overflow-wrap: anywhere; }
  strong { font-weight: bold; }
  em { font-style: italic; }
`;

const BoxIcon = styled.img`
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  image-rendering: pixelated;
`;

const BoxButtons = styled.div`
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: 4px 12px 12px;
`;

const BoxButton = styled.button`
  min-width: 72px;
  padding: 4px 10px;
  font-family: inherit;
  font-size: 12px;
  background: #c0c0c0;
  border: 2px solid;
  border-color: #fff #404040 #404040 #fff;
  cursor: pointer;

  &:active { border-color: #404040 #fff #fff #404040; }
  &:focus-visible { outline: 1px dotted #000; outline-offset: -5px; }
`;

const RunRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const RunInput = styled.input`
  flex: 1;
  min-width: 0;
  padding: 3px 4px;
  font-family: inherit;
  font-size: 12px;
  border: 2px solid;
  border-color: #808080 #fff #fff #808080;
  background: #fff;
`;
