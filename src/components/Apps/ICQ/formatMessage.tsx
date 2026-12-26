import { Fragment, type ReactNode } from 'react';

// Shows a chat reply as plain text with the few marks the assistant uses:
// **bold**, *italic*, `code`, bullet lists and line breaks. Everything is
// rendered as React text nodes, so no markup from a message is ever executed.

const INLINE = /(\*\*[^*\n]+\*\*|\*[^*\s][^*\n]*\*|`[^`\n]+`)/g;

function inline(text: string, keyPrefix: string): ReactNode[] {
  return text.split(INLINE).filter(Boolean).map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) return <strong key={key}>{part.slice(2, -2)}</strong>;
    if (part.length > 2 && part.startsWith('*') && part.endsWith('*')) return <em key={key}>{part.slice(1, -1)}</em>;
    if (part.length > 2 && part.startsWith('`') && part.endsWith('`')) return <code key={key}>{part.slice(1, -1)}</code>;
    return <Fragment key={key}>{part}</Fragment>;
  });
}

export function formatMessage(content: string): ReactNode {
  const lines = content.replace(/\r\n?/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let list: ReactNode[] = [];
  const flushList = () => {
    if (list.length) blocks.push(<ul key={`ul-${blocks.length}`}>{list}</ul>);
    list = [];
  };
  lines.forEach((line, i) => {
    const bullet = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/.exec(line);
    const heading = /^\s*#{1,6}\s+(.*)$/.exec(line);
    if (bullet) {
      list.push(<li key={`li-${i}`}>{inline(bullet[1], `li-${i}`)}</li>);
      return;
    }
    flushList();
    if (!line.trim()) return;
    if (heading) blocks.push(<p key={`p-${i}`}><strong>{inline(heading[1], `h-${i}`)}</strong></p>);
    else blocks.push(<p key={`p-${i}`}>{inline(line, `p-${i}`)}</p>);
  });
  flushList();
  return blocks;
}
