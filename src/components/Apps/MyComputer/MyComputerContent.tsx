import { useState } from 'react';
import styled from 'styled-components';
import { showDialog } from '../../Desktop/dialogBus';

const OPEN_MESSAGES: Record<string, { title: string; text: string }> = {
  floppy: { title: '3½ Floppy (A:)', text: 'A:\\ is not accessible.\n\nThe device is not ready.' },
  'c-drive': { title: '(C:)', text: 'C:\\ is not accessible.\n\nAccess is denied.' },
  'd-drive': { title: 'New (D:)', text: 'Please insert a disc into drive D:.' },
  'control-panel': { title: 'Control Panel', text: 'This program is not installed on this computer.' },
  printers: { title: 'Printers', text: 'No printers are installed.' },
  dialup: { title: 'Dial-Up Networking', text: 'There was no dial tone. Check that your modem is connected to the phone line.' },
};

interface FileIconProps {
  id: string;
  icon: string;
  label: string;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onOpen: (id: string) => void;
}

const FileIcon = ({ id, icon, label, isSelected, onSelect, onOpen }: FileIconProps) => {
  return (
    <IconContainer
      $isSelected={isSelected}
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(id);
      }}
      onDoubleClick={(e) => { e.stopPropagation(); onOpen(id); }}
      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onOpen(id); } }}
    >
      <IconImage src={icon} alt="" $isSelected={isSelected} />
      <IconLabel $isSelected={isSelected}>{label}</IconLabel>
    </IconContainer>
  );
};

interface FolderItem { id: string; icon: string; label: string }

const COMPUTER_ITEMS: FolderItem[] = [
  { id: 'floppy', icon: '/icons/floppy.svg', label: '3½ Floppy (A:)' },
  { id: 'c-drive', icon: '/icons/hard-drive.png', label: '(C:)' },
  { id: 'd-drive', icon: '/icons/cd-drive.png', label: 'New (D:)' },
  { id: 'control-panel', icon: '/icons/control-panel.svg', label: 'Control Panel' },
  { id: 'printers', icon: '/icons/printer.png', label: 'Printers' },
  { id: 'dialup', icon: '/icons/dialup.png', label: 'Dial-Up Networking' },
];

// Things Alfonso threw away in the nineties
const BIN_ITEMS: FolderItem[] = [
  { id: 'clippy', icon: '/icons/egg-agent.png', label: 'clippy.exe' },
  { id: 'old-homepage', icon: '/icons/ie-page.png', label: 'old_page.htm' },
  { id: 'cv-final', icon: '/icons/document.png', label: 'CV_v7.doc' },
  { id: 'passwords', icon: '/icons/file-text.png', label: 'secret.txt' },
];

const BIN_MESSAGES: Record<string, { title: string; text: string; icon?: 'error' | 'info' }> = {
  clippy: { title: 'clippy.exe', icon: 'info', text: 'It looks like you are trying to restore a paperclip. Would you like help with that? (No. That is why it is in here.)' },
  'old-homepage': { title: 'old_page.htm', icon: 'info', text: 'This page has been under construction since 1997. Please check back soon!' },
  'cv-final': { title: 'CV_v7.doc', icon: 'info', text: 'An older version. The current CV is on the desktop: open CV.doc.' },
  passwords: { title: 'secret.txt', text: 'Access is denied.\n\nNice try. hunter2 was never the password.' },
};

interface FolderViewProps { items?: FolderItem[]; messages?: Record<string, { title: string; text: string; icon?: 'error' | 'info' }> }

const MyComputerContent = ({ items = COMPUTER_ITEMS, messages = OPEN_MESSAGES }: FolderViewProps) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSelect = (id: string) => {
    setSelectedId(id === selectedId ? null : id);
  };

  const handleOpen = (id: string) => {
    const message = messages[id];
    if (message) showDialog({ kind: 'message', icon: 'error', ...message });
  };

  const handleBackgroundClick = () => {
    setSelectedId(null);
  };

  return (
    <Container onClick={handleBackgroundClick}>
      <IconGrid>
        {items.map(item => (
          <FileIcon
            key={item.id}
            id={item.id}
            icon={item.icon}
            label={item.label}
            isSelected={selectedId === item.id}
            onSelect={handleSelect}
            onOpen={handleOpen}
          />
        ))}
      </IconGrid>
    </Container>
  );
};

const Container = styled.div`
  width: 100%;
  height: 100%;
  background-color: #fff;
`;

const IconGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px;
  align-content: flex-start;
`;

const IconContainer = styled.div<{ $isSelected: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 70px;
  padding: 4px;
  cursor: pointer;
`;

const IconImage = styled.img<{ $isSelected: boolean }>`
  width: 32px;
  height: 32px;
  image-rendering: pixelated;
  background-color: ${props => props.$isSelected ? '#000080' : 'transparent'};
  padding: 2px;
`;

const IconLabel = styled.span<{ $isSelected: boolean }>`
  font-size: 11px;
  font-family: 'MS Sans Serif', Tahoma, sans-serif;
  text-align: center;
  margin-top: 2px;
  padding: 1px 2px;
  background-color: ${props => props.$isSelected ? '#000080' : 'transparent'};
  color: ${props => props.$isSelected ? '#fff' : '#000'};
  word-wrap: break-word;
  max-width: 68px;
`;

export const RecycleBinContent = () => <MyComputerContent items={BIN_ITEMS} messages={BIN_MESSAGES} />;

export default MyComputerContent;
