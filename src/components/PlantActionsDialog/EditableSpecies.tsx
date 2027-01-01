"use client";

import { cva, cx } from "class-variance-authority";
import { apiClient } from "../../api/client.ts";
import { useInlineEdit } from "../../hooks/useInlineEdit.ts";
import { useMutation } from "../../hooks/useMutation.ts";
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
  canEdit: boolean;
}

export function EditableSpecies({ plantId, species, canEdit }: EditableSpeciesProps) {
  const { suggestions, isOpen, setIsOpen, fetchSuggestions, clearSuggestions } = useSpeciesSuggestions();
  const { send, pending, error, clearError } = useMutation();
  const { editing, commit, inputProps } = useInlineEdit({
    value: species ?? "",
    canEdit: canEdit && !pending,
    onSave: (name) =>
      send(
        () =>
          apiClient.api.plants[":id"].classify.$post({
            param: { id: String(plantId) },
            json: { species: name },
          }),
        "Couldn't save species",
        { 422: "Species not found" },
      ),
    onCancel: clearError,
  });

  return (
    <>
      <Popover open={editing && isOpen} onOpenChange={setIsOpen}>
        <PopoverAnchor asChild>
          <input
            {...inputProps}
            className={cx(speciesInput(), editing ? speciesInputEditing() : speciesInputReadOnly())}
            placeholder={canEdit && !editing ? "Add species..." : undefined}
            onChange={(e) => {
              inputProps.onChange(e);
              fetchSuggestions(e.target.value);
            }}
            onClick={() => {
              clearSuggestions();
              inputProps.onClick();
            }}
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
                commit(s.canonicalName);
              }}
            >
              {s.canonicalName}
            </button>
          ))}
        </PopoverContent>
      </Popover>
      {error && (
        <p className={speciesError()} role="alert">
          {error}
        </p>
      )}
    </>
  );
}
