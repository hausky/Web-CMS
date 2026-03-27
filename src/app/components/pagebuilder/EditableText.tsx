import React from 'react';
import { cn } from '../ui/utils';

interface EditableTextProps {
  as?: React.ElementType;
  value: string;
  editable?: boolean;
  className?: string;
  singleLine?: boolean;
  onChange?: (value: string) => void;
}

export function EditableText({
  as,
  value,
  editable = false,
  className,
  singleLine = false,
  onChange,
}: EditableTextProps) {
  const Tag = as ?? 'div';

  const getNormalizedValue = (event: React.FocusEvent<HTMLElement>) => {
    const rawValue = singleLine ? event.currentTarget.textContent : event.currentTarget.innerText;
    const normalized = (rawValue ?? '').replace(/\r\n?/g, '\n');
    if (!singleLine) return normalized;
    return normalized
      .replace(/\n+/g, ' ')
      .replace(/[ \t]+/g, ' ')
      .trim();
  };

  const handleBlur = (event: React.FocusEvent<HTMLElement>) => {
    if (!editable || !onChange) return;
    const nextValue = getNormalizedValue(event);
    if (nextValue !== value) {
      onChange(nextValue);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (!editable || !singleLine) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      (event.currentTarget as HTMLElement).blur();
    }
  };

  return (
    <Tag
      contentEditable={editable}
      suppressContentEditableWarning
      spellCheck={editable}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className={cn(
        editable && 'rounded focus:outline-none focus:ring-2 focus:ring-primary/40',
        !singleLine && 'whitespace-pre-wrap',
        className,
      )}
    >
      {value}
    </Tag>
  );
}
