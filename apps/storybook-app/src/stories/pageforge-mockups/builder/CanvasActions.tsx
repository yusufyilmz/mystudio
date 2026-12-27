import styles from "./playground.module.css";

import { Button } from "@mystudio/ui/button";
import { EyeOff, Plus, Trash2 } from "@mystudio/ui/icons";

export const edges = {
  above: { axis: "rows", label: "Add row above", position: "before" },
  below: { axis: "rows", label: "Add row below", position: "after" },
  left: { axis: "columns", label: "Add column left", position: "before" },
  right: { axis: "columns", label: "Add column right", position: "after" },
} as const;

type Props = {
  add: (edge: keyof typeof edges) => void;
  rows: boolean;
  columns: boolean;
  hide?: () => void;
  remove?: () => void;
  page?: boolean;
};

export function CanvasActions({ add, rows, columns, hide, remove, page }: Props) {
  return (
    <fieldset
      aria-label="Selected item actions"
      className={styles.selectionActions}
      data-page={page}
      data-selection-actions=""
    >
      {(Object.keys(edges) as (keyof typeof edges)[]).map((edge) => {
        const { axis, label } = edges[edge];
        if (!(axis === "rows" ? rows : columns)) return null;
        return (
          <Button
            className={styles.edgeAdd}
            data-edge={edge}
            key={edge}
            onClick={() => add(edge)}
            size="icon-sm"
            tooltip={label}
            variant="neutral"
          >
            <Plus aria-hidden="true" />
          </Button>
        );
      })}
      {(hide || remove) && (
        <div className={styles.itemTools}>
          {hide && (
            <Button
              aria-label="Hide selected item"
              onClick={hide}
              size="icon-sm"
              tooltip="Hide in preview"
              variant="neutral"
            >
              <EyeOff aria-hidden="true" />
            </Button>
          )}
          {remove && (
            <Button
              onClick={remove}
              size="icon-sm"
              tooltip="Delete selected item"
              variant="neutral"
            >
              <Trash2 aria-hidden="true" />
            </Button>
          )}
        </div>
      )}
    </fieldset>
  );
}
