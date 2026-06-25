'use client';

import { forwardRef, useRef } from 'react';
import { SquarePen } from 'lucide-react';

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  editLabel?: string;
};

const AccountEditInput = forwardRef<HTMLInputElement, Props>(function AccountEditInput(
  { className = '', editLabel = 'Edit field', ...props },
  ref,
) {
  const innerRef = useRef<HTMLInputElement>(null);

  const setRefs = (node: HTMLInputElement | null) => {
    innerRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  const focusInput = () => {
    innerRef.current?.focus();
  };

  return (
    <div className="account-field__edit">
      <input ref={setRefs} className={`account-field__input${className ? ` ${className}` : ''}`} {...props} />
      <button
        type="button"
        className="account-field__edit-btn"
        onClick={focusInput}
        aria-label={editLabel}
        tabIndex={-1}
      >
        <SquarePen size={15} strokeWidth={1.75} aria-hidden />
      </button>
    </div>
  );
});

export default AccountEditInput;
