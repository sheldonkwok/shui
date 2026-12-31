"use client";

import { cva, cx } from "class-variance-authority";
import { useEffect, useRef, useState } from "react";
import { apiClient } from "../../api/client.ts";
import { notebook } from "../../styles/notebook.ts";
import { cls } from "../../styles/palette.ts";
import { Popover, PopoverAnchor, PopoverContent } from "../ui/Popover.tsx";
import { useSpeciesSuggestions } from "./useSpeciesSuggestions.ts";

const speciesInput = cva([
  notebook.pencil,
  cls.placeholderPencil,
  "w-full h-[26px] p-0 box-border rounded-none border-0 border-b-2 border-solid bg-transparent focus:outline-none truncate",
]);
const speciesError = cva(notebook.error);
const speciesInputReadOnly = cva("border-b-transparent cursor-pointer hover:opacity-70");
const speciesInputEditing = cva(["cursor-text", cls.borderBPrimaryGreen]);
const suggestionItem = cva([
  notebook.ink,
  cls.hoverBgCream,
  "block w-full px-2 py-1.5 border-none bg-transparent text-left cursor-pointer",
]);

interface EditableSpeciesProps {
  plantId: number;
  species: string | null;
  onClassified: () => void;
  canEdit: boolean;
}

export function EditableSpecies({ plantId, species, onClassified, canEdit }: EditableSpeciesProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(species ?? "");
  const { suggestions, isOpen, setIsOpen, fetchSuggestions, clearSuggestions } = useSpeciesSuggestions();
  const [classifyError, setClassifyError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const committingRef = useRef(false);

  useEffect(() => {
    setInputValue(species ?? "");
  }, [species]);

  const handleClick = () => {
    if (!canEdit) return;
    setIsEditing(true);
    inputRef.current?.focus();
  };

  const stopEditing = () => {
    setIsEditing(false);
    clearSuggestions();
  };

  const cancel = () => {
    setClassifyError(null);
    setInputValue(species ?? "");
    stopEditing();
  };

  const classify = async (value: string) => {
    const trimmed = value.trim();
    if (!trimmed || trimmed === species) {
      cancel();
      return;
    }
    try {
      const res = await apiClient.api.plants[":id"].classify.$post({
        param: { id: String(plantId) },
        json: { species: trimmed },
      });
      if (res.ok) {
        setClassifyError(null);
        onClassified();
      } else {
        setInputValue(species ?? "");
        setClassifyError(res.status === 422 ? "Species not found" : "Couldn't save species");
      }
    } catch {
      setInputValue(species ?? "");
      setClassifyError("Couldn't save species");
    }
    stopEditing();
  };

  const handleSuggestionSelect = (name: string) => {
    committingRef.current = true;
    clearSuggestions();
    setInputValue(name);
    classify(name);
  };

  const handleBlur = () => {
    if (!isEditing) return;
    if (committingRef.current) {
      committingRef.current = false;
      return;
    }
    setTimeout(() => {
      if (committingRef.current) return;
      classify(inputValue);
    }, 150);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isEditing) return;
    if (e.key === "Enter") {
      committingRef.current = true;
      inputRef.current?.blur();
      classify(inputValue);
    }
    if (e.key === "Escape") {
      committingRef.current = true;
      cancel();
    }
  };

  return (
    <>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverAnchor asChild>
          <input
            ref={inputRef}
            className={cx(speciesInput(), isEditing ? speciesInputEditing() : speciesInputReadOnly())}
            readOnly={!isEditing}
            value={inputValue}
            placeholder={canEdit && !isEditing ? "Add species..." : undefined}
            onChange={(e) => {
              setInputValue(e.target.value);
              fetchSuggestions(e.target.value);
            }}
            onClick={handleClick}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
          />
        </PopoverAnchor>
        <PopoverContent
          align="start"
          className="box-border w-72 p-1"
          onOpenAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={() => setIsOpen(false)}
        >
          {suggestions.map((s) => (
            <button
              key={s.scientificName}
              type="button"
              className={cx(suggestionItem())}
              onMouseDown={(e) => {
                e.preventDefault();
                handleSuggestionSelect(s.canonicalName);
              }}
            >
              {s.canonicalName}
            </button>
          ))}
        </PopoverContent>
      </Popover>
      {classifyError && (
        <p className={speciesError()} role="alert">
          {classifyError}
        </p>
      )}
    </>
  );
}
