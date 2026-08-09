// Minimal markdown renderer for AI-generated notes. We deliberately don't
// pull in a markdown dependency for this one use case — it only needs to
// handle the small subset of markdown Gemini actually produces for these
// prompts: headers, bold text, and bullet/numbered lists.
function renderInline(text, keyPrefix) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={`${keyPrefix}-${i}`} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={`${keyPrefix}-${i}`}>{part}</span>;
  });
}

export function MiniMarkdown({ text }) {
  const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let list = null; // { type: 'ul' | 'ol', items: [] }

  function flushList() {
    if (!list) return;
    const Tag = list.type;
    blocks.push(
      <Tag key={`list-${blocks.length}`} className={Tag === 'ul' ? 'list-disc pl-5 space-y-1' : 'list-decimal pl-5 space-y-1'}>
        {list.items.map((item, i) => (
          <li key={i}>{renderInline(item, `li-${blocks.length}-${i}`)}</li>
        ))}
      </Tag>,
    );
    list = null;
  }

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();

    if (!line) {
      flushList();
      return;
    }

    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      flushList();
      const level = heading[1].length;
      const sizeClass = level <= 2 ? 'text-base font-bold text-white' : 'text-sm font-bold text-emerald-300';
      blocks.push(
        <p key={`h-${idx}`} className={`mt-3 first:mt-0 ${sizeClass}`}>
          {renderInline(heading[2], `h-${idx}`)}
        </p>,
      );
      return;
    }

    const bullet = line.match(/^[-*]\s+(.*)$/);
    if (bullet) {
      if (!list || list.type !== 'ul') {
        flushList();
        list = { type: 'ul', items: [] };
      }
      list.items.push(bullet[1]);
      return;
    }

    const numbered = line.match(/^\d+[.)]\s+(.*)$/);
    if (numbered) {
      if (!list || list.type !== 'ol') {
        flushList();
        list = { type: 'ol', items: [] };
      }
      list.items.push(numbered[1]);
      return;
    }

    flushList();
    blocks.push(
      <p key={`p-${idx}`} className="leading-relaxed">
        {renderInline(line, `p-${idx}`)}
      </p>,
    );
  });

  flushList();
  return <div className="space-y-2">{blocks}</div>;
}
