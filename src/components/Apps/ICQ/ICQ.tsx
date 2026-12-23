import { useState, useEffect, useRef } from 'react';
import styled, { keyframes } from 'styled-components';
import { showDialog } from '../../Desktop/dialogBus';
import { sendChatMessage } from '../../../services/chatService';
import type { ChatMessage } from '../../../services/chatService';
import { ApiError } from '../../../services/api';
import { formatMessage } from './formatMessage';

interface ICQProps {
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  unreadCount: number;
}

const UIN = '33809676';
const FLOWER = '/icons/icq-flower.svg';

const clock = (time?: number) =>
  time ? new Date(time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '';

const ICQ = ({ messages, setMessages, unreadCount }: ICQProps) => {
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Send initial welcome message from Alfonso (only once)
  useEffect(() => {
    if (messages.length > 0) return;

    const welcomeMessage = "Hey! Welcome to my Windows 95 site! I'm Alfonso's digital twin. Feel free to ask me anything about Alfonso, his projects, or just chat! :-)";

    // Simulate Alfonso sending the first message
    const timer = setTimeout(() => {
      setMessages(prev => prev.length ? prev : [{ role: 'assistant', content: welcomeMessage, time: Date.now() }]);
    }, 1000);
    return () => clearTimeout(timer);
  }, [messages.length, setMessages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isTyping) return;

    const userMessage = inputValue.trim();
    setInputValue('');

    const newMessages: ChatMessage[] = [...messages, { role: 'user', content: userMessage, time: Date.now() }];
    setMessages(newMessages);
    setIsTyping(true);

    try {
      // Filter history to only include messages after the first user message
      // (Gemini requires history to start with 'user' role)
      // A message whose reply failed is left out together with its notice.
      const sent = messages.filter((m, i) => !m.local && !(m.role === 'user' && messages[i + 1]?.local));
      const firstUserIdx = sent.findIndex(m => m.role === 'user');
      // The server keeps at most 20 earlier turns, so more is never sent.
      let historyForApi = firstUserIdx >= 0 ? sent.slice(firstUserIdx).slice(-20) : [];
      while (historyForApi.length && historyForApi[0].role !== 'user') historyForApi = historyForApi.slice(1);

      const response = await sendChatMessage(userMessage, historyForApi);
      setMessages(prev => [...prev, { role: 'assistant', content: response, time: Date.now() }]);
    } catch (error) {
      const busy = error instanceof ApiError && error.status === 429;
      const errorResponse = busy
        ? "I'm chatting with a lot of people right now! Give me a few seconds and try again. ⏳"
        : "Oops! Connection lost. Try again in a moment! 📡";
      // A local notice: shown here, never sent back as part of the conversation.
      setMessages(prev => [...prev, { role: 'assistant', content: errorResponse, local: true, time: Date.now() }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleContactClick = () => {
    setShowChat(true);
  };

  if (!showChat) {
    // Contact list
    return (
      <ICQContainer>
        <ListArea>
          <Divider><span>Online</span></Divider>
          <Contact
            role="button"
            tabIndex={0}
            $blink={unreadCount > 0}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleContactClick(); } }}
            onClick={handleContactClick}
            onDoubleClick={handleContactClick}
          >
            {unreadCount > 0 ? <Envelope aria-hidden="true" /> : <Flower src={FLOWER} alt="" />}
            <ContactName>Alfonso</ContactName>
            {unreadCount > 0 && <Unread aria-label={`${unreadCount} new`}>({unreadCount})</Unread>}
          </Contact>
          <Divider><span>Offline</span></Divider>
          {['CyberDude_1997', 'WebMistress', 'xX_Neo_Xx'].map(name => (
            <Contact key={name} $offline aria-disabled="true">
              <Flower src={FLOWER} alt="" $offline />
              <ContactName>{name}</ContactName>
            </Contact>
          ))}
        </ListArea>

        <WideButton
          type="button"
          onClick={() => showDialog({ kind: 'message', title: 'System Notice', icon: 'info', text: 'Welcome to ICQ! You have no new system messages. Remember: never give your password to anyone, not even to someone who says they are from ICQ.' })}
        >
          <NoticeIcon aria-hidden="true" /> System Notice
        </WideButton>
        <WideButton
          type="button"
          onClick={() => showDialog({ kind: 'message', title: 'ICQ', icon: 'info', text: 'The ICQ directory is not reachable from this computer. Alfonso is already on your list. Double-click his name to send a message.' })}
        >
          <FindIcon aria-hidden="true" /> Add/Find Users
        </WideButton>
        <BottomRow>
          <MenuButton
            type="button"
            onClick={() => showDialog({ kind: 'message', title: 'About ICQ', icon: 'info', text: `ICQ - I Seek You. Logged in as Guest. Your contact Alfonso (ICQ# ${UIN}) is online.` })}
          >
            <Flower src={FLOWER} alt="" /> <b>ICQ</b>
          </MenuButton>
          <StatusButton aria-label="Status: Online">
            <Flower src={FLOWER} alt="" /> Online
          </StatusButton>
        </BottomRow>
      </ICQContainer>
    );
  }

  // Message window
  return (
    <ICQContainer>
      <ToRow>
        <ToLabel>To:</ToLabel>
        <Flower src={FLOWER} alt="" />
        <ToField title="Nick">Alfonso</ToField>
        <ToLabel>ICQ#</ToLabel>
        <ToField title="ICQ number">{UIN}</ToField>
      </ToRow>

      <History aria-live="polite">
        {messages.map((msg, index) => (
          <Entry key={index}>
            <EntryHead $isUser={msg.role === 'user'}>
              {msg.role === 'user' ? 'You' : 'Alfonso'}{msg.time ? ` (${clock(msg.time)})` : ''}:
            </EntryHead>
            <MessageText>{msg.role === 'user' ? msg.content : formatMessage(msg.content)}</MessageText>
          </Entry>
        ))}
        {isTyping && (
          <TypingIndicator>
            <TypingDot style={{ animationDelay: '0ms' }} />
            <TypingDot style={{ animationDelay: '150ms' }} />
            <TypingDot style={{ animationDelay: '300ms' }} />
            <TypingText>Alfonso is typing a message...</TypingText>
          </TypingIndicator>
        )}
        <div ref={messagesEndRef} />
      </History>

      <EnterLabel>
        <span>Enter Message:</span>
        <span>Chars: {inputValue.length}</span>
      </EnterLabel>
      <MessageInput
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyPress}
        maxLength={1000}
        rows={3}
        aria-label="Message Alfonso"
        disabled={isTyping}
      />
      <ButtonRow>
        <DialogButton type="button" aria-label="Back to contacts" onClick={() => setShowChat(false)}>Contacts</DialogButton>
        <DialogButton type="button" $primary onClick={handleSendMessage} disabled={isTyping || !inputValue.trim()}>
          Send
        </DialogButton>
      </ButtonRow>
    </ICQContainer>
  );
};

// Animations
const bounce = keyframes`
  0%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-3px); }
`;

const blink = keyframes`
  0%, 49% { visibility: visible; }
  50%, 100% { visibility: hidden; }
`;

const raised = `
  background: #c0c0c0;
  border: 2px solid;
  border-color: #fff #000 #000 #fff;
  box-shadow: inset -1px -1px 0 #808080, inset 1px 1px 0 #dfdfdf;
`;

const sunken = `
  border: 2px solid;
  border-color: #808080 #fff #fff #808080;
  box-shadow: inset 1px 1px 0 #000;
`;

const ICQContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  padding: 3px;
  gap: 3px;
  background: #c0c0c0;
  font-size: 11px;
  color: #000;
`;

const ListArea = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  background: #fff;
  padding: 2px 0 6px;
  ${sunken}
`;

const Divider = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 5px 4px 3px;
  color: #000080;
  font-weight: bold;

  &::before, &::after {
    content: '';
    flex: 1;
    height: 2px;
    border-top: 1px solid #808080;
    border-bottom: 1px solid #dfdfdf;
  }
`;

const Contact = styled.div<{ $offline?: boolean; $blink?: boolean }>`
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  min-height: 20px;
  cursor: ${p => (p.$offline ? 'default' : 'pointer')};
  color: ${p => (p.$offline ? '#c00000' : '#0000c0')};
  outline: none;

  ${p => !p.$offline && `
    &:hover, &:focus-visible { background: #000080; color: #fff; }
  `}

  @media (pointer: coarse) {
    min-height: 32px;
  }
`;

const Flower = styled.img<{ $offline?: boolean }>`
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  image-rendering: auto;
  filter: ${p => (p.$offline ? 'grayscale(1) brightness(1.25) contrast(0.8)' : 'none')};
`;

const Envelope = styled.span`
  width: 16px;
  height: 12px;
  flex-shrink: 0;
  box-sizing: border-box;
  border: 1px solid #000;
  background:
    linear-gradient(to top right, transparent calc(50% - 1px), #000 calc(50% - 1px), #000 50%, transparent 50%) left top / 50% 60% no-repeat,
    linear-gradient(to top left, transparent calc(50% - 1px), #000 calc(50% - 1px), #000 50%, transparent 50%) right top / 50% 60% no-repeat,
    #ffff80;
  animation: ${blink} 1s steps(1) infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const ContactName = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Unread = styled.span`
  font-weight: bold;
`;

const buttonBase = `
  ${raised}
  font: inherit;
  color: #000;
  min-height: 23px;
  padding: 2px 8px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;

  &:active:not(:disabled) {
    border-color: #000 #fff #fff #000;
    box-shadow: inset 1px 1px 0 #808080;
    padding: 3px 7px 1px 9px;
  }

  &:focus-visible {
    outline: 1px dotted #000;
    outline-offset: -5px;
  }

  &:disabled {
    color: #808080;
    text-shadow: 1px 1px 0 #fff;
    cursor: default;
  }

  @media (pointer: coarse) {
    min-height: 34px;
  }
`;

const WideButton = styled.button`
  ${buttonBase}
  flex-shrink: 0;
  width: 100%;
`;

const NoticeIcon = styled.span`
  width: 14px;
  height: 11px;
  box-sizing: border-box;
  border: 1px solid #000;
  background: linear-gradient(#fff 0 3px, #000080 3px 4px, #fff 4px 6px, #000080 6px 7px, #fff 7px);
`;

const FindIcon = styled.span`
  position: relative;
  width: 14px;
  height: 14px;

  &::before {
    content: '';
    position: absolute;
    left: 1px;
    top: 1px;
    width: 7px;
    height: 7px;
    border: 2px solid #000080;
    border-radius: 50%;
    background: #c8e8ff;
  }

  &::after {
    content: '';
    position: absolute;
    left: 9px;
    top: 8px;
    width: 2px;
    height: 6px;
    background: #000;
    transform: rotate(-45deg);
  }
`;

const BottomRow = styled.div`
  display: flex;
  flex-shrink: 0;
  gap: 3px;
`;

const MenuButton = styled.button`
  ${buttonBase}
  flex: 0 0 auto;
`;

const StatusButton = styled.div`
  ${sunken}
  flex: 1;
  min-height: 23px;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 0 6px;
  background: #c0c0c0;
`;

// Message window
const ToRow = styled.div`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 4px;
  padding: 3px 2px 1px;
`;

const ToLabel = styled.span`
  flex-shrink: 0;
`;

const ToField = styled.span`
  ${sunken}
  background: #fff;
  padding: 1px 4px;
  min-width: 0;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const History = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 4px 6px;
  background: #fff;
  ${sunken}
`;

const Entry = styled.div`
  margin-bottom: 8px;
`;

const EntryHead = styled.div<{ $isUser: boolean }>`
  font-weight: bold;
  color: ${p => (p.$isUser ? '#c00000' : '#0000c0')};
  margin-bottom: 1px;
`;

const MessageText = styled.div`
  font-size: 12px;
  color: #000;
  line-height: 1.35;
  word-wrap: break-word;
  overflow-wrap: anywhere;
  white-space: pre-wrap;

  p { margin: 0 0 6px; white-space: normal; }
  p:last-child { margin-bottom: 0; }
  ul { margin: 0 0 6px 16px; padding: 0; list-style: disc; white-space: normal; }
  li { margin-bottom: 2px; }
  strong { font-weight: bold; }
  em { font-style: italic; }
  code { font-family: 'Courier New', monospace; background: #e0e0e0; padding: 0 2px; }
`;

const TypingIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 3px;
  color: #808080;
`;

const TypingDot = styled.div`
  width: 4px;
  height: 4px;
  background: #808080;
  animation: ${bounce} 0.6s infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const TypingText = styled.span`
  margin-left: 4px;
  font-style: italic;
`;

const EnterLabel = styled.div`
  display: flex;
  flex-shrink: 0;
  justify-content: space-between;
  padding: 1px 2px 0;
`;

const MessageInput = styled.textarea`
  flex-shrink: 0;
  display: block;
  width: 100%;
  box-sizing: border-box;
  resize: none;
  padding: 3px 4px;
  font: inherit;
  font-size: 12px;
  background: #fff;
  color: #000;
  border-radius: 0;
  ${sunken}

  &:focus {
    outline: none;
  }

  &:disabled {
    background: #c0c0c0;
  }

  @media (pointer: coarse) {
    font-size: 16px;
  }
`;

const ButtonRow = styled.div`
  display: flex;
  flex-shrink: 0;
  justify-content: space-between;
  gap: 6px;
`;

const DialogButton = styled.button<{ $primary?: boolean }>`
  ${buttonBase}
  min-width: 75px;
  ${p => p.$primary && 'outline: 1px solid #000; outline-offset: 0;'}
`;

export default ICQ;
