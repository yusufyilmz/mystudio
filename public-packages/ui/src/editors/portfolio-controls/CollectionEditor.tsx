"use client";

import { useState } from "react";

import { Button } from "../../actions/button";
import { Card } from "../../cards/card";
import { useUiText } from "../../layout/locale";
import { ViewState } from "../../layout/page-variants/ViewState";
import { MoveButtons, moveItem } from "../sortable-list";
import { collectionEditorStyles } from "./styles";
import type { CollectionEditorItem, CollectionEditorProps } from "./types";

export function CollectionEditor<T extends CollectionEditorItem>({
  title,
  items,
  onChange,
  create,
  render,
  getTitle,
  getSummary,
  collapsible = false,
  onRemove,
  maxItems,
}: CollectionEditorProps<T>) {
  const uiText = useUiText("collectionEditor");

  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <section className={collectionEditorStyles.element1}>
      <div className={collectionEditorStyles.element2}>
        <h2>{title}</h2>
        <Button
          disabled={maxItems !== undefined && items.length >= maxItems}
          onClick={() => {
            const item = create();
            onChange([...items, item]);
            setExpanded(item.id);
          }}
          type="button"
          variant="outline"
        >
          {uiText("addTitle", "+ Add {title}", { title: title.toLowerCase() })}
        </Button>
      </div>
      {items.length === 0 && (
        <ViewState
          description={uiText("addFirstItemAbove", "Add your first item above.")}
          layout="stack"
          title={uiText("nothingHereYet", "Nothing here yet.")}
          type="ghost"
        />
      )}
      {items.map((item, index) => (
        <Card asChild interaction="static" key={item.id} layout="plain">
          <article
            className={
              collapsible ? "editor-collection-item min-w-0" : collectionEditorStyles.element5
            }
          >
            {collapsible && (
              <Button
                aria-controls={`collection-${item.id}`}
                aria-expanded={expanded === item.id}
                aria-label={`${expanded === item.id ? uiText("close", "Close") : uiText("edit", "Edit")} ${getTitle(item) || uiText("untitledItem", "new item")}`}
                className="editor-collection-toggle h-auto min-h-12 w-full justify-between gap-sm rounded-[inherit] px-md py-s text-left whitespace-normal wrap-anywhere text-card-foreground focus-visible:-outline-offset-2 aria-expanded:bg-foreground/5"
                onClick={() => setExpanded(expanded === item.id ? null : item.id)}
                type="button"
                variant="ghost"
              >
                <span className="min-w-0 flex-1">
                  <strong className="font-medium">
                    {getTitle(item) || uiText("newItem", "New item")}
                  </strong>
                  {getSummary && (
                    <small className="block text-xs font-normal text-muted-foreground">
                      {getSummary(item)}
                    </small>
                  )}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {expanded === item.id ? uiText("close", "Close") : uiText("edit", "Edit")}
                </span>
              </Button>
            )}
            <div
              className={collapsible ? "px-md pt-s pb-md" : undefined}
              hidden={collapsible && expanded !== item.id}
              id={`collection-${item.id}`}
            >
              <div className={collectionEditorStyles.element6}>
                <h3>{getTitle(item) || uiText("newItem", "New item")}</h3>
                <div className={collectionEditorStyles.element7}>
                  <MoveButtons
                    count={items.length}
                    index={index}
                    label={getTitle(item)}
                    move={(step) => onChange(moveItem(items, index, index + step))}
                  />
                  <Button
                    onClick={() => {
                      if (
                        window.confirm(
                          uiText(
                            "removeTitleChangesTake",
                            "Remove {title}? Changes take effect when you save.",
                            {
                              title: getTitle(item) || uiText("item", "this item"),
                            },
                          ),
                        )
                      ) {
                        if (onRemove) onRemove(item);
                        else onChange(items.filter((row) => row.id !== item.id));
                      }
                    }}
                    size="sm"
                    type="button"
                    variant="destructive"
                  >
                    {uiText("remove", "Remove")}
                  </Button>
                </div>
              </div>
              <div className={collectionEditorStyles.element9}>
                {render(item, (changed) =>
                  onChange(items.map((row) => (row.id === item.id ? changed : row))),
                )}
              </div>
            </div>
          </article>
        </Card>
      ))}
    </section>
  );
}
