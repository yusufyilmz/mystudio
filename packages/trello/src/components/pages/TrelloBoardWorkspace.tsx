"use client";

import { type DragEvent, type FormEvent, useRef, useState } from "react";

import { Alert } from "@mystudio/ui/alert";
import { Button } from "@mystudio/ui/button";
import { Card } from "@mystudio/ui/card";
import { Dialog, DialogContent } from "@mystudio/ui/dialog";
import { Input } from "@mystudio/ui/input";
import { Label } from "@mystudio/ui/label";
import { Textarea } from "@mystudio/ui/textarea";
import { Typography } from "@mystudio/ui/typography";

import { trelloBoardHref } from "../../board-creation";
import type { BoardCommand, BoardCommandResult } from "../../board-workspace";
import type { TrelloCard as CardData, TrelloBoard, TrelloList } from "../../types";
import { TrelloCard } from "../cards/TrelloCard";
import { CardOrigin } from "./card-navigation";
import { useBoardCommand } from "./useBoardCommand";

type Editor = { type: "board" } | { type: "list" } | { type: "newCard"; listId: string };

interface WorkspaceProps {
  action: (command: BoardCommand) => Promise<BoardCommandResult>;
  board: TrelloBoard;
  cards: CardData[];
  cardsHref: string;
  children?: React.ReactNode;
  lists: TrelloList[];
}

function saveCommand(editor: Editor, form: FormData): BoardCommand {
  const details = {
    desc: String(form.get("description") ?? ""),
    name: String(form.get("name") ?? ""),
  };
  switch (editor.type) {
    case "board":
      return { ...details, type: "editBoard" };
    case "list":
      return { name: details.name, type: "addList" };
    case "newCard":
      return { ...details, listId: editor.listId, type: "addCard" };
  }
}

function BoardStatus({
  pending,
  error,
  empty,
}: {
  pending: boolean;
  error: string;
  empty: boolean;
}) {
  return (
    <>
      {pending && (
        <p className="text-sm text-muted-foreground" role="status">
          Updating board…
        </p>
      )}
      {error && <Alert title={error} variant="destructive" />}
      {empty && (
        <p className="text-sm text-muted-foreground">Add a list to start organizing cards.</p>
      )}
    </>
  );
}

export function TrelloBoardWorkspace({
  action,
  board,
  cards,
  lists,
  cardsHref,
  children,
}: WorkspaceProps) {
  const [editor, setEditor] = useState<Editor>();
  const { submit, error, setError, pending } = useBoardCommand(action);
  const origin = useRef<HTMLAnchorElement | null>(null);
  const initial = editor?.type === "board" ? board : undefined;
  const title = {
    board: "Edit board",

    list: "Add list",
    newCard: "Add card",
  };
  const href = trelloBoardHref(board);

  function open(next?: Editor) {
    setError("");
    setEditor(next);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor) return;
    if ((await submit(saveCommand(editor, new FormData(event.currentTarget)))).ok) open();
  }

  async function remove() {
    if (
      initial &&
      window.confirm(`Permanently delete “${initial.name}” and all its cards?`) &&
      (await submit({ type: "deleteBoard" })).ok
    )
      open();
  }
  function drop(event: DragEvent, listId: string, beforeCardId?: string) {
    event.preventDefault();
    event.stopPropagation();
    const cardId = event.dataTransfer.getData("application/x-mystudio-trello-card");
    if (!cards.some(({ id }) => id === cardId) || cardId === beforeCardId) return;
    return submit({ beforeCardId, cardId, listId, type: "moveCard" });
  }

  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-border bg-linear-to-br from-primary/10 to-card p-4 sm:p-6">
        <div className="grid min-w-0 flex-1 basis-72 gap-2">
          <Typography as="h1" className="wrap-anywhere font-semibold tracking-tight" variant="h3">
            {board.name}
          </Typography>
          {board.desc && (
            <p className="whitespace-pre-wrap wrap-anywhere text-muted-foreground">{board.desc}</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button disabled={pending} onClick={() => open({ type: "list" })} type="button">
            Add list
          </Button>
          <Button
            disabled={pending}
            onClick={() => open({ type: "board" })}
            type="button"
            variant="outline"
          >
            Edit board
          </Button>
          {href && (
            <Button href={href} variant="ghost">
              Open in Trello
            </Button>
          )}
        </div>
      </header>
      <BoardStatus empty={!lists.length} error={editor ? "" : error} pending={pending} />
      <section
        aria-label="Board lists"
        className="flex min-w-0 snap-x items-start gap-3 overflow-x-auto rounded-xl border border-border/70 bg-muted/20 p-3 sm:gap-4 sm:p-4"
      >
        {lists
          .toSorted((left, right) => left.pos - right.pos)
          .map((list) => {
            const column = cards
              .filter(({ idList }) => idList === list.id)
              .sort((left, right) => left.pos - right.pos);
            return (
              <Card
                className="grid w-[min(16rem,78vw)] shrink-0 snap-start content-start gap-2.5 border-border/70 bg-muted/65 p-3"
                interaction="static"
                key={list.id}
                layout="custom"
                onDragOver={(event) => {
                  if (
                    !pending &&
                    event.dataTransfer.types.includes("application/x-mystudio-trello-card")
                  )
                    event.preventDefault();
                }}
                onDrop={(event) => drop(event, list.id)}
              >
                <div className="flex items-start justify-between gap-2 px-0.5 pb-1">
                  <h2 className="min-w-0 wrap-anywhere text-sm leading-snug font-semibold">
                    {list.name}
                  </h2>
                  <span className="rounded-md bg-card px-1.5 text-xs tabular-nums text-muted-foreground">
                    {column.length}
                    <span className="sr-only"> cards</span>
                  </span>
                </div>
                {column.map((item) => (
                  <div key={item.id} onDrop={(event) => drop(event, list.id, item.id)}>
                    <TrelloCard
                      card={item}
                      className="gap-0 border-border/80 bg-card shadow-sm hover:border-primary/40"
                      draggable={!pending}
                      href={`${cardsHref}/${encodeURIComponent(item.id)}`}
                      origin={origin}
                      showActions={false}
                    />
                  </div>
                ))}
                <Button
                  className="justify-start text-muted-foreground"
                  disabled={pending}
                  onClick={() => open({ listId: list.id, type: "newCard" })}
                  type="button"
                  variant="ghost"
                >
                  <span aria-hidden="true">+</span> Add card
                </Button>
              </Card>
            );
          })}
      </section>
      <Dialog
        onOpenChange={(visible) => {
          if (!visible && !pending) open();
        }}
        open={Boolean(editor)}
      >
        {editor && (
          <DialogContent description={initial?.name ?? board.name} title={title[editor.type]}>
            {error && <Alert title={error} variant="destructive" />}
            <form className="grid gap-2" key={initial?.id ?? editor.type} onSubmit={save}>
              <Label htmlFor="trello-name">Name</Label>
              <Input
                defaultValue={initial?.name}
                disabled={pending}
                id="trello-name"
                maxLength={100}
                name="name"
                required
              />
              {editor.type !== "list" && (
                <>
                  <Label htmlFor="trello-description">Description</Label>
                  <Textarea
                    defaultValue={initial?.desc}
                    disabled={pending}
                    id="trello-description"
                    maxLength={1000}
                    name="description"
                    rows={3}
                  />
                </>
              )}
              <div className="flex flex-wrap gap-2">
                <Button disabled={pending} type="submit">
                  {initial ? "Save changes" : title[editor.type]}
                </Button>
                {initial && (
                  <Button disabled={pending} onClick={remove} type="button" variant="destructive">
                    Delete board
                  </Button>
                )}
              </div>
            </form>
          </DialogContent>
        )}
      </Dialog>
      <CardOrigin.Provider value={origin}>{children}</CardOrigin.Provider>
    </>
  );
}
