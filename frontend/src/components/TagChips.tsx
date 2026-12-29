import { TAGS } from '../types';
import type { Tag } from '../types';
import './TagChips.css';

interface TagChipsProps {
  value: Tag | '';
  onChange: (tag: Tag | '') => void;
  /** Show an "All" chip (for filtering). The editor hides it: a note always has a tag. */
  showAll?: boolean;
}

/** Row of clickable tag chips, used for the filter and in the editor. */
export function TagChips({ value, onChange, showAll = false }: TagChipsProps) {
  const options: (Tag | '')[] = showAll ? ['', ...TAGS] : TAGS;

  return (
    <div className="tag-chips" role="radiogroup" aria-label="Tag">
      {options.map((tag) => (
        <button
          key={tag || 'all'}
          type="button"
          role="radio"
          aria-checked={value === tag}
          className={`chip ${tag ? `chip-${tag.toLowerCase()}` : ''} ${value === tag ? 'active' : ''}`}
          onClick={() => onChange(tag)}
        >
          {tag || 'All'}
        </button>
      ))}
    </div>
  );
}
