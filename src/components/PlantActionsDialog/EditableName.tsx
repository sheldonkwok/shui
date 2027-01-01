import { cva, cx } from "class-variance-authority";
import { apiClient } from "../../api/client.ts";
import { useInlineEdit } from "../../hooks/useInlineEdit.ts";
import { useMutation } from "../../hooks/useMutation.ts";
import { notebook } from "../../styles/notebook.ts";
import { cls } from "../../styles/palette.ts";
import { DialogTitle } from "../ui/Dialog.tsx";

const nameInput = cva([
  notebook.title,
  "w-full h-[38px] p-0 box-border rounded-none border-0 border-b-2 border-solid bg-transparent focus:outline-none truncate",
]);
const nameError = cva(notebook.error);
const nameInputReadOnly = cva("border-b-transparent cursor-pointer hover:opacity-70");
const nameInputEditing = cva(["cursor-text", cls.borderBPrimaryGreen]);

interface EditableNameProps {
  plantId: number;
  plantName: string;
  canEdit: boolean;
}

export function EditableName({ plantId, plantName, canEdit }: EditableNameProps) {
  const { send, pending, error, clearError } = useMutation();
  const { editing, draft, inputProps } = useInlineEdit({
    value: plantName,
    canEdit: canEdit && !pending,
    onSave: (name) =>
      send(
        () => apiClient.api.plants[":id"].$patch({ param: { id: String(plantId) }, json: { name } }),
        "Couldn't rename",
      ),
    onCancel: clearError,
  });

  return (
    <>
      <DialogTitle className="sr-only">{draft}</DialogTitle>
      <input
        className={cx(nameInput(), editing ? nameInputEditing() : nameInputReadOnly())}
        {...inputProps}
      />
      {error && (
        <p className={nameError()} role="alert">
          {error}
        </p>
      )}
    </>
  );
}
