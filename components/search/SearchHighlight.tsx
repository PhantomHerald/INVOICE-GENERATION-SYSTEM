import './SearchHighlight.css';

type Props = {
  text: string;
  query: string;
  className?: string;
};

export default function SearchHighlight({ text, query, className }: Props) {
  const q = query.trim();
  if (!q) return <span className={className}>{text}</span>;

  const lowerText = text.toLowerCase();
  const lowerQ = q.toLowerCase();
  const idx = lowerText.indexOf(lowerQ);

  if (idx === -1) {
    const tokens = q.split(/\s+/).filter(Boolean);
    for (const token of tokens) {
      const ti = lowerText.indexOf(token.toLowerCase());
      if (ti !== -1) {
        return (
          <span className={className}>
            {text.slice(0, ti)}
            <mark className="search-highlight">{text.slice(ti, ti + token.length)}</mark>
            {text.slice(ti + token.length)}
          </span>
        );
      }
    }
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className}>
      {text.slice(0, idx)}
      <mark className="search-highlight">{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </span>
  );
}
