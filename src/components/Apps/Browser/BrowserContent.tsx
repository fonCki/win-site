import { useState, useEffect, useRef } from 'react';
import styled, { css, keyframes } from 'styled-components';
import HomePage from './HomePage';
import { showDialog } from '../../Desktop/dialogBus';

const ICONS = {
  page: '/icons/ie-page.png',
  search: '/icons/ie-search_web-0.png',
  favorites: '/icons/ie-favorites.png',
  history: '/icons/ie-history-0.png',
  mail: '/icons/ie-mail.png',
  print: '/icons/ie-printer-0.png',
  zone: '/icons/ie-zone.png',
};

const HOME_URL = 'http://fonchi.ridao.ar/';

// A menu title with its keyboard letter underlined, as in the original
const Accel = ({ text }: { text: string }) => (
  <><u>{text[0]}</u>{text.slice(1)}</>
);

const BrowserContent = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [statusText, setStatusText] = useState(`Opening page ${HOME_URL}...`);
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (refreshTimer.current) clearTimeout(refreshTimer.current); }, []);

  // Initial load animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
      setStatusText('Done');
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  // Refresh - just show loading animation briefly
  const handleRefresh = () => {
    setIsLoading(true);
    setStatusText(`Opening page ${HOME_URL}...`);
    if (refreshTimer.current) clearTimeout(refreshTimer.current);
    refreshTimer.current = setTimeout(() => {
      setIsLoading(false);
      setStatusText('Done');
    }, 1000);
  };

  const about = () => showDialog({
    kind: 'message',
    icon: 'info',
    title: 'About Internet Explorer',
    text: 'Microsoft Internet Explorer 5. Version 5.00.2314.1003. Cipher strength: 40-bit. This page is best viewed at 800 x 600 with 256 colours.',
  });

  const offline = (what: string) => showDialog({
    kind: 'message',
    icon: 'info',
    title: 'Internet Explorer',
    text: `${what} is not available: this computer is only connected to Fonchi's Homepage.`,
  });

  return (
    <Container>
      {/* Menu band, with the activity indicator at its right end */}
      <MenuBand>
        <Band>
          <MenuBarItem type="button" onClick={() => offline('The File menu')}><Accel text="File" /></MenuBarItem>
          <MenuBarItem type="button" onClick={() => offline('The Edit menu')}><Accel text="Edit" /></MenuBarItem>
          <MenuBarItem type="button" onClick={handleRefresh}><Accel text="View" /></MenuBarItem>
          <MenuBarItem type="button" onClick={() => offline('Your Favorites list')}>F<u>a</u>vorites</MenuBarItem>
          <MenuBarItem type="button" onClick={() => offline('The Tools menu')}><Accel text="Tools" /></MenuBarItem>
          <MenuBarItem type="button" onClick={about}><Accel text="Help" /></MenuBarItem>
        </Band>
        <Throbber $busy={isLoading} aria-hidden="true">
          <svg viewBox="0 0 22 18" width="22" height="18">
            <g className="flag">
              <path d="M5 3.2q3-1.6 5.6 0v5q-2.6-1.6-5.6 0z" fill="#ff3b1f" />
              <path d="M11.4 3.5q3 1.6 5.6 0v5q-2.6 1.6-5.6 0z" fill="#3fbf2f" />
              <path d="M5 9.2q3-1.6 5.6 0v5q-2.6-1.6-5.6 0z" fill="#2f6fff" />
              <path d="M11.4 9.5q3 1.6 5.6 0v5q-2.6 1.6-5.6 0z" fill="#ffd21f" />
            </g>
            <g className="trail" fill="#fff">
              <rect x="1" y="4" width="1" height="1" /><rect x="3" y="5" width="1" height="1" />
              <rect x="1" y="8" width="1" height="1" /><rect x="3" y="10" width="1" height="1" />
              <rect x="1" y="12" width="1" height="1" /><rect x="2" y="6" width="1" height="1" />
            </g>
          </svg>
        </Throbber>
      </MenuBand>

      {/* Standard buttons */}
      <Band $toolbar>
        <ToolbarButton disabled title="Back">
          <BackIcon />
          <ToolbarLabel>Back</ToolbarLabel>
        </ToolbarButton>
        <Caret aria-hidden="true" $disabled />
        <ToolbarButton disabled title="Forward">
          <ForwardIcon />
          <ToolbarLabel>Forward</ToolbarLabel>
        </ToolbarButton>
        <Caret aria-hidden="true" $disabled />
        <ToolbarButton disabled={!isLoading} title="Stop" onClick={() => { if (refreshTimer.current) clearTimeout(refreshTimer.current); setIsLoading(false); setStatusText('Done'); }}>
          <StopIcon />
          <ToolbarLabel>Stop</ToolbarLabel>
        </ToolbarButton>
        <ToolbarButton onClick={handleRefresh} title="Refresh">
          <RefreshIcon />
          <ToolbarLabel>Refresh</ToolbarLabel>
        </ToolbarButton>
        <ToolbarButton onClick={handleRefresh} title="Home">
          <HomeIcon />
          <ToolbarLabel>Home</ToolbarLabel>
        </ToolbarButton>
        <ToolbarSeparator />
        <ToolbarButton title="Search" onClick={() => offline('Web search')}>
          <ToolbarIcon src={ICONS.search} alt="" />
          <ToolbarLabel>Search</ToolbarLabel>
        </ToolbarButton>
        <ToolbarButton title="Favorites" onClick={() => offline('Your Favorites list')}>
          <ToolbarIcon src={ICONS.favorites} alt="" />
          <ToolbarLabel>Favorites</ToolbarLabel>
        </ToolbarButton>
        <ToolbarButton title="History" onClick={() => offline('The History list')}>
          <ToolbarIcon src={ICONS.history} alt="" />
          <ToolbarLabel>History</ToolbarLabel>
        </ToolbarButton>
        <ToolbarSeparator />
        <ToolbarButton title="Mail" onClick={() => offline('Mail')}>
          <ToolbarIcon src={ICONS.mail} alt="" />
          <ToolbarLabel>Mail</ToolbarLabel>
        </ToolbarButton>
        <ToolbarButton title="Print" onClick={() => window.print()}>
          <ToolbarIcon src={ICONS.print} alt="" />
          <ToolbarLabel>Print</ToolbarLabel>
        </ToolbarButton>
      </Band>

      {/* Address band */}
      <Band $address>
        <AddressLabel>A<u>d</u>dress</AddressLabel>
        <AddressInputWrapper>
          <PageIconImg src={ICONS.page} alt="" />
          <AddressDisplay>{HOME_URL}</AddressDisplay>
          <DropdownButton type="button" tabIndex={-1} aria-hidden="true" />
        </AddressInputWrapper>
        <GoButton type="button" onClick={handleRefresh} title="Go to the address">
          <GoIcon /> Go
        </GoButton>
        <LinksBand aria-hidden="true">Links <span>»</span></LinksBand>
      </Band>

      {/* Page */}
      <BrowserFrame>
        {isLoading ? <BlankPage /> : <HomePage />}
      </BrowserFrame>

      {/* Status bar */}
      <StatusBarContainer>
        <StatusSection $grow>
          <StatusIconSmall src={ICONS.page} alt="" />
          <StatusLabel>{statusText || 'Done'}</StatusLabel>
        </StatusSection>
        <StatusSection $width={110}>
          {isLoading && <Progress><span /></Progress>}
        </StatusSection>
        <StatusSection $width={20} />
        <StatusSection $width={20} />
        <StatusSection $width={130}>
          <StatusIconSmall src={ICONS.zone} alt="" />
          <StatusLabel>Internet zone</StatusLabel>
        </StatusSection>
      </StatusBarContainer>
    </Container>
  );
};

// --- Toolbar pictures, drawn on the pixel grid ---

const svgProps = { width: 20, height: 20, viewBox: '0 0 20 20', 'aria-hidden': true, shapeRendering: 'crispEdges' as const };

const BackIcon = () => (
  <svg {...svgProps}>
    <path d="M9 3v4h8v6H9v4L2 10z" fill="#1c9c1c" stroke="#003c00" strokeWidth="1" strokeLinejoin="miter" />
    <path d="M8 6L4 10M9 8h7" stroke="#8fe88f" strokeWidth="1" fill="none" />
  </svg>
);

const ForwardIcon = () => (
  <svg {...svgProps}>
    <path d="M11 3v4H3v6h8v4l7-7z" fill="#1c9c1c" stroke="#003c00" strokeWidth="1" strokeLinejoin="miter" />
    <path d="M12 6l4 4M4 8h7" stroke="#8fe88f" strokeWidth="1" fill="none" />
  </svg>
);

const Sheet = () => (
  <>
    <path d="M4 1.5h8.5l3 3v14H4z" fill="#fff" stroke="#000" strokeWidth="1" />
    <path d="M12.5 1.5v3h3" fill="#c0c0c0" stroke="#000" strokeWidth="1" />
  </>
);

const StopIcon = () => (
  <svg {...svgProps}>
    <Sheet />
    <circle cx="10" cy="11" r="5.5" fill="#e00000" stroke="#600000" strokeWidth="1" shapeRendering="auto" />
    <path d="M7.5 8.5l5 5M12.5 8.5l-5 5" stroke="#fff" strokeWidth="2" shapeRendering="auto" />
  </svg>
);

const RefreshIcon = () => (
  <svg {...svgProps}>
    <Sheet />
    <g shapeRendering="auto" fill="none" stroke="#008000" strokeWidth="1.6">
      <path d="M13.5 9.5a3.6 3.6 0 0 0-6.6-.8" />
      <path d="M6.5 12.5a3.6 3.6 0 0 0 6.6.8" />
    </g>
    <path d="M5.6 6.6l.6 3.4 3-1.4z" fill="#008000" shapeRendering="auto" />
    <path d="M14.4 15.4l-.6-3.4-3 1.4z" fill="#008000" shapeRendering="auto" />
  </svg>
);

const HomeIcon = () => (
  <svg {...svgProps}>
    <path d="M3.5 10.5h13v8h-13z" fill="#fff" stroke="#000" strokeWidth="1" />
    <path d="M10 2L1.5 10.5h17z" fill="#c82020" stroke="#000" strokeWidth="1" strokeLinejoin="miter" shapeRendering="auto" />
    <path d="M14 3.5h2v4l-2-2z" fill="#808080" stroke="#000" strokeWidth="1" />
    <path d="M8.5 13.5h3v5h-3z" fill="#806040" stroke="#000" strokeWidth="1" />
    <path d="M5 12h2v2H5zM13 12h2v2h-2z" fill="#40a0ff" stroke="#000" strokeWidth="0.6" />
  </svg>
);

const GoIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
    <circle cx="7" cy="7" r="6" fill="#2ea02e" stroke="#0a500a" />
    <path d="M3.5 7h5M6.5 4.5L9.5 7 6.5 9.5" fill="none" stroke="#fff" strokeWidth="1.6" />
  </svg>
);

// --- Styles ---

const slide = keyframes`
  from { transform: translateX(-100%); }
  to { transform: translateX(260%); }
`;

const wave = keyframes`
  0%, 100% { transform: translateX(0) skewY(0); }
  50% { transform: translateX(1px) skewY(-6deg); }
`;

const twinkle = keyframes`
  0%, 100% { opacity: 0.2; }
  50% { opacity: 1; }
`;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: #c0c0c0;
  font-size: 11px;
  color: #000;
`;

const MenuBand = styled.div`
  display: flex;
  flex-shrink: 0;
  align-items: stretch;
  border-bottom: 1px solid #808080;
  box-shadow: 0 1px 0 #fff;
  margin-bottom: 1px;
`;

// One Explorer band: the raised double bar at its left edge, then its content
const Band = styled.div<{ $toolbar?: boolean; $address?: boolean }>`
  position: relative;
  display: flex;
  flex: ${p => (p.$toolbar || p.$address ? '0 0 auto' : '1')};
  min-width: 0;
  align-items: center;
  padding: ${p => (p.$toolbar ? '1px 2px 1px 12px' : p.$address ? '2px 2px 2px 12px' : '1px 2px 1px 12px')};
  gap: ${p => (p.$address ? '4px' : '0')};
  flex-wrap: ${p => (p.$toolbar ? 'wrap' : 'nowrap')};
  ${p => (p.$toolbar || p.$address) && `
    border-bottom: 1px solid #808080;
    box-shadow: 0 1px 0 #fff;
    margin-bottom: 1px;
  `}

  &::before {
    content: '';
    position: absolute;
    left: 3px;
    top: 3px;
    bottom: 3px;
    width: 6px;
    background:
      linear-gradient(90deg, #fff 0 1px, #c0c0c0 1px 2px, #808080 2px 3px, transparent 3px) left / 3px 100% no-repeat,
      linear-gradient(90deg, #fff 0 1px, #c0c0c0 1px 2px, #808080 2px 3px, transparent 3px) right / 3px 100% no-repeat;
  }
`;

const MenuBarItem = styled.button`
  font: inherit;
  color: #000;
  background: none;
  border: 1px solid transparent;
  padding: 2px 6px;
  cursor: default;

  &:hover, &:focus-visible {
    border-color: #fff #808080 #808080 #fff;
    outline: none;
  }

  &:active {
    border-color: #808080 #fff #fff #808080;
  }
`;

const Throbber = styled.div<{ $busy: boolean }>`
  flex: 0 0 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000;
  border: 1px solid;
  border-color: #808080 #fff #fff #808080;
  margin: 1px 1px 1px 0;

  .flag { transform-origin: 11px 9px; }
  .trail { opacity: 0.25; }

  ${p => p.$busy && css`
    .flag { animation: ${wave} 0.5s linear infinite; }
    .trail { animation: ${twinkle} 0.5s linear infinite; }
  `}

  @media (prefers-reduced-motion: reduce) {
    .flag, .trail { animation: none; }
  }
`;

const ToolbarButton = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  min-width: 46px;
  height: 38px;
  padding: 2px 3px 1px;
  font: inherit;
  color: #000;
  background: none;
  border: 1px solid transparent;
  cursor: default;

  /* Pictures are grey until the pointer is over the button */
  > svg, > img { filter: grayscale(1) contrast(0.9) brightness(1.05); }

  &:hover:not(:disabled), &:focus-visible:not(:disabled) {
    border-color: #fff #808080 #808080 #fff;
    outline: none;
    > svg, > img { filter: none; }
  }

  &:active:not(:disabled) {
    border-color: #808080 #fff #fff #808080;
    padding: 3px 2px 0 4px;
  }

  &:disabled {
    color: #808080;
    text-shadow: 1px 1px 0 #fff;
    > svg, > img { filter: grayscale(1) brightness(1.5) contrast(0.45); }
  }

  @media (max-width: 480px) {
    min-width: 40px;
  }
`;

const ToolbarIcon = styled.img`
  width: 20px;
  height: 20px;
  image-rendering: auto;
`;

const ToolbarLabel = styled.span`
  line-height: 12px;
  white-space: nowrap;
`;

const Caret = styled.span<{ $disabled?: boolean }>`
  align-self: center;
  width: 0;
  height: 0;
  margin: -12px 5px 0 -2px;
  border: 3px solid transparent;
  border-top-color: ${p => (p.$disabled ? '#808080' : '#000')};
  border-bottom: 0;
`;

const ToolbarSeparator = styled.div`
  align-self: stretch;
  width: 2px;
  margin: 3px 3px;
  border-left: 1px solid #808080;
  border-right: 1px solid #fff;
`;

const AddressLabel = styled.span`
  flex-shrink: 0;
  padding: 0 2px;
`;

const AddressInputWrapper = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  height: 22px;
  box-sizing: border-box;
  background: #fff;
  border: 2px solid;
  border-color: #808080 #fff #fff #808080;
  box-shadow: inset 1px 1px 0 #000, inset -1px -1px 0 #dfdfdf;
`;

const PageIconImg = styled.img`
  width: 16px;
  height: 16px;
  margin: 0 3px;
  flex-shrink: 0;
  image-rendering: pixelated;
`;

const AddressDisplay = styled.span`
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  user-select: text;
`;

const DropdownButton = styled.button`
  position: relative;
  flex-shrink: 0;
  width: 16px;
  height: 16px;
  margin-right: 1px;
  padding: 0;
  background: #c0c0c0;
  border: 1px solid;
  border-color: #fff #000 #000 #fff;
  box-shadow: inset -1px -1px 0 #808080;
  cursor: default;

  &::after {
    content: '';
    position: absolute;
    left: 3px;
    top: 5px;
    border: 4px solid transparent;
    border-top-color: #000;
    border-bottom: 0;
  }
`;

const GoButton = styled.button`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 3px;
  height: 22px;
  padding: 0 5px;
  font: inherit;
  color: #000;
  background: none;
  border: 1px solid transparent;
  cursor: default;

  &:hover, &:focus-visible {
    border-color: #fff #808080 #808080 #fff;
    outline: none;
  }

  &:active {
    border-color: #808080 #fff #fff #808080;
  }
`;

const LinksBand = styled.span`
  flex-shrink: 0;
  padding: 0 2px 0 8px;
  border-left: 1px solid #808080;
  box-shadow: inset 1px 0 0 #fff;

  span { font-weight: bold; margin-left: 4px; }

  @media (max-width: 480px) {
    display: none;
  }
`;

const BrowserFrame = styled.div`
  flex: 1;
  min-height: 0;
  container-type: inline-size;
  overflow: auto;
  background-color: #fff;
  border: 2px solid;
  border-color: #808080 #fff #fff #808080;
  box-shadow: inset 1px 1px 0 #000;
  position: relative;
`;

const BlankPage = styled.div`
  height: 100%;
  background: #fff;
`;

const StatusBarContainer = styled.div`
  display: flex;
  flex-shrink: 0;
  gap: 2px;
  padding: 2px 0 0;
  background-color: #c0c0c0;
`;

const StatusSection = styled.div<{ $grow?: boolean; $width?: number }>`
  display: flex;
  align-items: center;
  flex: ${p => (p.$grow ? '1 1 0' : `0 1 ${p.$width}px`)};
  min-width: 0;
  height: 18px;
  padding: 0 3px;
  border: 1px solid;
  border-color: #808080 #fff #fff #808080;
  overflow: hidden;
  white-space: nowrap;

  @media (max-width: 480px) {
    ${p => p.$width === 20 && 'display: none;'}
    ${p => p.$width === 110 && 'display: none;'}
  }
`;

const StatusLabel = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
`;

const StatusIconSmall = styled.img`
  width: 14px;
  height: 14px;
  margin-right: 4px;
  flex-shrink: 0;
  image-rendering: pixelated;
`;

const Progress = styled.div`
  position: relative;
  width: 100%;
  height: 10px;
  overflow: hidden;

  span {
    position: absolute;
    inset: 0 auto 0 0;
    width: 40%;
    background: repeating-linear-gradient(90deg, #000080 0 7px, transparent 7px 9px);
    animation: ${slide} 1.4s linear infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    span { animation: none; }
  }
`;

export default BrowserContent;
