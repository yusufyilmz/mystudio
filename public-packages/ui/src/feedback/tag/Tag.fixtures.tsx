import { useRef, useState } from "react";

import { Button } from "../../actions/button";
import { Tag, type TagProps } from "./Tag";

export const tagVariants = ["neutral", "brand", "danger", "info", "success", "warning"] as const;

export const tagSizes = ["s", "m", "l"] as const;

export function RemovableTag({ presentation }: Pick<TagProps, "presentation">) {
  const [visible, setVisible] = useState(true);
  const control = useRef<HTMLButtonElement>(null);
  return (
    <div className="grid gap-s">
      <div className="min-h-6">
        {visible && (
          <Tag
            label="Portfolio"
            onRemove={() => {
              setVisible(false);
              control.current?.focus();
            }}
            presentation={presentation}
            variant="brand"
          />
        )}
      </div>
      <Button
        className="w-fit"
        onClick={() => setVisible(!visible)}
        ref={control}
        size="sm"
        variant="outline"
      >
        {visible ? "Remove tag" : "Restore tag"}
      </Button>
    </div>
  );
}

export function SelectableTag({ selected = false, ...props }: TagProps) {
  const [pressed, setPressed] = useState(selected);
  return (
    <Tag {...props} onClick={() => setPressed(!pressed)} presentation="chip" selected={pressed} />
  );
}

type Example = readonly [name: string, props: TagProps];

export function TagComparison({
  examples,
  showRemoval = false,
}: {
  examples: readonly Example[];
  showRemoval?: boolean;
}) {
  const named = examples.length > 1;
  return (
    <table className="mx-auto text-start text-xs">
      <thead className="border-b border-border text-muted-foreground">
        <tr>
          {named && (
            <th className="py-s pe-sm text-start font-normal" scope="col">
              Example
            </th>
          )}
          <th className="px-s py-s font-normal" scope="col">
            Tag
          </th>
          <th className="px-s py-s font-normal" scope="col">
            Chip
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {examples.map(([name, props]) => (
          <tr key={name}>
            {named && (
              <th className="py-s pe-sm text-start font-normal text-muted-foreground" scope="row">
                {name}
              </th>
            )}
            <td className="px-s py-s text-center">
              <Tag {...props} presentation="tag" />
            </td>
            <td className="px-s py-s text-center">
              <SelectableTag {...props} onRemove={undefined} selected={props.selected ?? true} />
            </td>
          </tr>
        ))}
        {showRemoval && (
          <tr>
            <th className="py-s pe-sm text-start font-normal text-muted-foreground" scope="row">
              Removable
            </th>
            <td className="px-s py-s">
              <RemovableTag />
            </td>
            <td className="px-s py-s">
              <RemovableTag presentation="chip" />
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
