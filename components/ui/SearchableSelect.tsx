'use client';

import {
  useEffect,
  useEffectEvent,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, LoaderCircle, Search } from 'lucide-react';
import './SearchableSelect.css';

export type SearchableSelectOption = {
  value: string;
  label: string;
  description?: string;
  leading?: ReactNode;
  keywords?: string;
};

type SearchableSelectProps = {
  options: SearchableSelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  loading?: boolean;
  loadingMessage?: string;
  error?: string | null;
  onRetry?: () => void;
  onOpen?: () => void;
  disabled?: boolean;
  id?: string;
  ariaLabel?: string;
  compact?: boolean;
};

export default function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  searchPlaceholder = 'Search options',
  emptyMessage = 'No options found',
  loading = false,
  loadingMessage = 'Loading options…',
  error = null,
  onRetry,
  onOpen,
  disabled = false,
  id,
  ariaLabel,
  compact = false,
}: SearchableSelectProps) {
  const generatedId = useId();
  const triggerId = id ?? `searchable-select-${generatedId}`;
  const listboxId = `${triggerId}-listbox`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({});

  const selectedOption = options.find((option) => option.value === value);
  const filteredOptions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return options;
    return options.filter((option) =>
      [option.label, option.description, option.keywords]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(normalized),
    );
  }, [options, query]);

  useEffect(() => {
    if (!open) return;
    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const availableBelow = window.innerHeight - rect.bottom - 12;
      const openAbove = availableBelow < 260 && rect.top > availableBelow;
      setMenuStyle({
        position: 'fixed',
        left: Math.max(8, rect.left),
        width: Math.min(rect.width, window.innerWidth - 16),
        maxHeight: Math.max(180, openAbove ? rect.top - 12 : availableBelow),
        ...(openAbove
          ? { bottom: window.innerHeight - rect.top + 6 }
          : { top: rect.bottom + 6 }),
      });
    };
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open]);

  const handleOpen = useEffectEvent(() => onOpen?.());

  useEffect(() => {
    if (!open) return;
    handleOpen();
    const frame = window.requestAnimationFrame(() => searchRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  function openMenu() {
    setQuery('');
    setActiveIndex(0);
    setOpen(true);
  }

  function closeAndRestoreFocus() {
    setOpen(false);
    setQuery('');
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  }

  function selectOption(option: SearchableSelectOption) {
    onChange(option.value);
    closeAndRestoreFocus();
  }

  function handleSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeAndRestoreFocus();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, filteredOptions.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === 'Enter' && filteredOptions[activeIndex]) {
      event.preventDefault();
      selectOption(filteredOptions[activeIndex]);
    }
  }

  return (
    <div className={`searchable-select${compact ? ' searchable-select--compact' : ''}`}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        className="searchable-select__trigger"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? listboxId : undefined}
        disabled={disabled}
        onClick={() => (open ? closeAndRestoreFocus() : openMenu())}
      >
        {selectedOption ? (
          <span className="searchable-select__selection">
            {selectedOption.leading && (
              <span className="searchable-select__leading" aria-hidden>
                {selectedOption.leading}
              </span>
            )}
            <span className="searchable-select__selection-copy">
              <strong>{selectedOption.label}</strong>
              {selectedOption.description && <small>{selectedOption.description}</small>}
            </span>
          </span>
        ) : (
          <span className="searchable-select__placeholder">{placeholder}</span>
        )}
        <ChevronDown size={15} aria-hidden className="searchable-select__chevron" />
      </button>

      {open && typeof document !== 'undefined' &&
        createPortal(
          <>
            <button
              type="button"
              className="searchable-select__backdrop"
              aria-label="Close options"
              onClick={closeAndRestoreFocus}
            />
            <div className="searchable-select__menu" style={menuStyle}>
              <div className="searchable-select__search-wrap">
                <Search size={15} aria-hidden />
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                />
              </div>

              <div id={listboxId} role="listbox" className="searchable-select__options">
                {loading ? (
                  <div className="searchable-select__state" role="status">
                    <LoaderCircle size={17} className="searchable-select__spinner" aria-hidden />
                    {loadingMessage}
                  </div>
                ) : error ? (
                  <div className="searchable-select__state searchable-select__state--error" role="alert">
                    <span>{error}</span>
                    {onRetry && (
                      <button type="button" onClick={onRetry}>Retry</button>
                    )}
                  </div>
                ) : filteredOptions.length === 0 ? (
                  <div className="searchable-select__state">{emptyMessage}</div>
                ) : (
                  filteredOptions.map((option, index) => {
                    const selected = option.value === value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        className={`searchable-select__option${index === activeIndex ? ' searchable-select__option--active' : ''}`}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => selectOption(option)}
                      >
                        {option.leading && (
                          <span className="searchable-select__leading" aria-hidden>
                            {option.leading}
                          </span>
                        )}
                        <span className="searchable-select__option-copy">
                          <strong>{option.label}</strong>
                          {option.description && <small>{option.description}</small>}
                        </span>
                        {selected && <Check size={15} className="searchable-select__check" aria-hidden />}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </>,
          document.body,
        )}
    </div>
  );
}
