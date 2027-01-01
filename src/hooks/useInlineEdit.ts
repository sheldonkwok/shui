"use client";
import { useEffect, useRef, useState } from "react";

interface InlineEditOptions {
  value: string;
  canEdit: boolean;
  onSave: (next: string) => Promise<boolean>;
  onCancel: () => void;
}

export function useInlineEdit({ value, canEdit, onSave, onCancel }: InlineEditOptions) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const start = () => {
    if (!canEdit) return;
    setEditing(true);
    inputRef.current?.focus();
  };

  const cancel = () => {
    setEditing(false);
    setDraft(value);
    onCancel();
  };

  const commit = async (next: string) => {
    const trimmed = next.trim();
    if (!trimmed || trimmed === value) {
      cancel();
      return;
    }
    setEditing(false);
    setDraft(trimmed);
    if (!(await onSave(trimmed))) setDraft(value);
  };

  const inputProps = {
    ref: inputRef,
    readOnly: !editing,
    value: draft,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setDraft(e.target.value),
    onClick: start,
    onBlur: () => {
      if (editing) commit(draft);
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (!editing) return;
      if (e.key === "Enter") inputRef.current?.blur();
      if (e.key === "Escape") cancel();
    },
  };

  return { editing, draft, commit, inputProps };
}
