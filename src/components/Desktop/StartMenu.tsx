import { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { logClick } from '../../services/analyticsService';
import { showDialog } from './dialogBus';

interface StartMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenApp: (appId: string, title: string) => void;
}

interface MenuItem {
  id: string;
  title: string;
  icon: string;
  hasSubmenu?: boolean;
  submenuItems?: MenuItem[];
  action?: () => void;
}

const StartMenu = ({ isOpen, onClose, onOpenApp }: StartMenuProps) => {
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, [isOpen]);

  if (!isOpen) return null;

  const programsItems: MenuItem[] = [
    { id: 'icq', title: 'ICQ', icon: '/icons/icq-flower.svg' },
    { id: 'homepage', title: "Fonchi's Homepage", icon: '/icons/internet.png' },
    { id: 'my-computer', title: 'My Computer', icon: '/icons/my-computer.png' },
    { id: 'cv-doc', title: 'CV.doc', icon: '/icons/document.png' },
    { id: 'minesweeper', title: 'Minesweeper', icon: '/icons/minesweeper.png' },
  ];

  const handleItemClick = (item: MenuItem) => {
    logClick('start-menu', item.id);
    if (item.id === 'shutdown') {
      window.location.assign('https://alfonso.ridao.ar');
      return;
    }
    onOpenApp(item.id, item.title);
    onClose();
  };

  const handleShutdown = () => {
    logClick('start-menu', 'shutdown');
    window.location.assign('https://alfonso.ridao.ar');
  };

  return (
    <MenuContainer ref={menuRef} role="menu" aria-label="Start menu" onClick={(e) => e.stopPropagation()}
      onKeyDown={e => {
        if (e.key === 'Escape') { onClose(); document.querySelector<HTMLButtonElement>('[aria-label="Start"]')?.focus(); }
        if ((e.key === 'Enter' || e.key === ' ') && e.target instanceof HTMLElement && e.target.getAttribute('role') === 'menuitem') {
          e.preventDefault(); e.stopPropagation(); e.target.click();
        }
      }}>
      {/* Windows 95 Banner */}
      <Banner>
        <BannerText>
          <b>Windows</b><span>95</span>
        </BannerText>
      </Banner>

      {/* Menu Items */}
      <MenuItems>
        {/* Programs */}
        <MenuItemRow
          role="menuitem"
          tabIndex={0}
          aria-label="Programs"
          aria-haspopup="menu"
          aria-expanded={activeSubmenu === 'programs'}
          onClick={() => setActiveSubmenu('programs')}
          onMouseEnter={() => setActiveSubmenu('programs')}
          onMouseLeave={() => setActiveSubmenu(null)}
        >
          <MenuIcon src="/icons/sm-programs.png" alt="" />
          <MenuLabel>Programs</MenuLabel>
          <MenuArrow>▶</MenuArrow>

          {activeSubmenu === 'programs' && (
            <Submenu role="menu" aria-label="Programs">
              {programsItems.map((item) => (
                <SubmenuItem aria-label={item.title} role="menuitem" tabIndex={0} key={item.id} onClick={e => { e.stopPropagation(); handleItemClick(item); }}>
                  <SmallIcon src={item.icon} alt="" />
                  <MenuLabel>{item.title}</MenuLabel>
                </SubmenuItem>
              ))}
            </Submenu>
          )}
        </MenuItemRow>

        {/* Documents */}
        <MenuItemRow role="menuitem" tabIndex={0} onClick={() => handleItemClick({ id: 'cv-doc', title: 'CV.doc', icon: '/icons/document.png' })}>
          <MenuIcon src="/icons/sm-documents.png" alt="" />
          <MenuLabel>Documents</MenuLabel>
        </MenuItemRow>

        {/* Settings */}
        <MenuItemRow $disabled>
          <MenuIcon src="/icons/sm-settings.png" alt="" />
          <MenuLabel>Settings</MenuLabel>
          <MenuArrow>▶</MenuArrow>
        </MenuItemRow>

        {/* Find */}
        <MenuItemRow $disabled>
          <MenuIcon src="/icons/sm-find.png" alt="" />
          <MenuLabel>Find</MenuLabel>
          <MenuArrow>▶</MenuArrow>
        </MenuItemRow>

        {/* Help */}
        <MenuItemRow role="menuitem" tabIndex={0} aria-label="Help" onClick={() => { logClick('start-menu', 'help'); showDialog({ kind: 'about' }); onClose(); }}>
          <MenuIcon src="/icons/sm-help.png" alt="" />
          <MenuLabel>Help</MenuLabel>
        </MenuItemRow>

        {/* Run */}
        <MenuItemRow role="menuitem" tabIndex={0} aria-label="Run" onClick={() => { logClick('start-menu', 'run'); showDialog({ kind: 'run' }); onClose(); }}>
          <MenuIcon src="/icons/sm-run.png" alt="" />
          <MenuLabel>Run...</MenuLabel>
        </MenuItemRow>

        <Divider />

        {/* Shut Down */}
        <MenuItemRow role="menuitem" tabIndex={0} onClick={handleShutdown}>
          <MenuIcon src="/icons/sm-shutdown.png" alt="" />
          <MenuLabel>Shut Down...</MenuLabel>
        </MenuItemRow>
      </MenuItems>
    </MenuContainer>
  );
};

const MenuContainer = styled.div`
  position: absolute;
  bottom: 30px;
  left: 0;
  width: 200px;
  background: #c0c0c0;
  border: 2px solid;
  border-top-color: #fff;
  border-left-color: #fff;
  border-right-color: #404040;
  border-bottom-color: #404040;
  box-shadow: inset -1px -1px 0 #808080, inset 1px 1px 0 #dfdfdf;
  border-right-color: #000;
  border-bottom-color: #000;
  display: flex;
  font-family: 'MS Sans Serif', Tahoma, sans-serif;
  z-index: 10001;
  max-height: calc(100% - 30px);
  @media (max-width: 420px) {
    max-width: calc(100% - 4px);
    overflow-y: auto;
  }
`;

const Banner = styled.div`
  width: 21px;
  flex-shrink: 0;
  background: #808080;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  overflow: hidden;
`;

const BannerText = styled.div`
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  white-space: nowrap;
  color: #c0c0c0;
  font-family: Arial, Helvetica, sans-serif;
  font-size: 18px;
  line-height: 21px;
  padding: 5px 0;

  b { color: #c0c0c0; font-weight: 900; }
  span { color: #fff; font-weight: normal; margin-top: 1px; }
`;

const MenuItems = styled.div`
  flex: 1;
  padding: 2px 0;
`;

const MenuItemRow = styled.div<{ $disabled?: boolean }>`
  display: flex;
  align-items: center;
  padding: 4px 8px 4px 6px;
  min-height: 24px;
  gap: 10px;
  cursor: ${props => props.$disabled ? 'default' : 'pointer'};

  ${props => props.$disabled && '> img { filter: grayscale(1); opacity: 0.55; }'}
  position: relative;
  flex-wrap: wrap;
  color: ${props => props.$disabled ? '#808080' : '#000'};

  &:hover, &:focus-visible {
    background: ${props => props.$disabled ? 'transparent' : '#000080'};
    color: ${props => props.$disabled ? '#808080' : '#fff'};
  }
`;

const MenuIcon = styled.img<{ $dim?: boolean }>`
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  image-rendering: auto;
`;

const SmallIcon = styled.img`
  width: 16px;
  height: 16px;
  flex-shrink: 0;
`;

const MenuLabel = styled.span`
  flex: 1;
  font-size: 11px;
`;

const MenuArrow = styled.span`
  font-size: 8px;
  margin-left: auto;
`;

const Submenu = styled.div`
  position: absolute;
  left: 100%;
  top: -2px;
  width: 180px;
  background: #c0c0c0;
  border: 2px solid;
  border-top-color: #fff;
  border-left-color: #fff;
  border-right-color: #404040;
  border-bottom-color: #404040;
  padding: 2px 0;
  box-shadow: inset -1px -1px 0 #808080, inset 1px 1px 0 #dfdfdf;
  border-right-color: #000;
  border-bottom-color: #000;
  color: #000;
  @media (max-width: 420px) {
    position: static;
    width: 100%;
    margin-top: 4px;
  }
`;

const SubmenuItem = styled.div`
  display: flex;
  align-items: center;
  padding: 4px 8px;
  gap: 8px;
  cursor: pointer;

  &:hover, &:focus-visible {
    background: #000080;
    color: #fff;
  }
`;

const Divider = styled.div`
  height: 1px;
  background: #808080;
  margin: 4px 4px;
  border-bottom: 1px solid #fff;
`;

export default StartMenu;
