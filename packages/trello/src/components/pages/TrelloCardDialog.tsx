"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useContext, useEffect, useState } from "react";

import { Alert } from "@mystudio/ui/alert";
import { Button } from "@mystudio/ui/button";
import { Dialog, DialogContent } from "@mystudio/ui/dialog";
import { Input } from "@mystudio/ui/input";
import { Label } from "@mystudio/ui/label";
import { SelectField, SelectItem } from "@mystudio/ui/select";
import { Typography } from "@mystudio/ui/typography";

import type { BoardCommand, BoardCommandResult, BoardCommentsResult } from "../../board-workspace";
import type { TrelloCard, TrelloList } from "../../types";
import { CardOrigin } from "./card-navigation";
import { useBoardCommand } from "./useBoardCommand";

type DialogProps = {
  action: (command: BoardCommand) => Promise<BoardCommandResult>;
  card: TrelloCard;
  lists: TrelloList[];
  comments: BoardCommentsResult;
  reload: () => Promise<BoardCommentsResult>;
  closeHref: string;
};
function CardComments({
  cardId,
  pending,
  comments,
  reload,
  submit,
}: Pick<DialogProps, "comments" | "reload"> & {
  cardId: string;
  pending: boolean;
  submit: DialogProps["action"];
}) {
  const [result, setResult] = useState<BoardCommentsResult | undefined>(comments);
  const [text, setText] = useState("");
  async function load() {
    setResult(undefined);
    try {
      setResult(await reload());
    } catch {
      setResult({ error: "Could not load comments." });
    }
  }
  async function post(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!text.trim()) return;
    const saved = await submit({ cardId, text, type: "addComment" });
    if (!saved.ok || !saved.comment) return;
    const comment = saved.comment;
    setText("");
    setResult((current) =>
      current && "comments" in current
        ? { comments: [comment, ...current.comments.filter(({ id }) => id !== comment.id)] }
        : current,
    );
  }

  return (
    <section className="grid gap-3 border-t border-border pt-4">
      <Typography as="h3" variant="h5">
        Comments
      </Typography>
      {!result ? (
        <p className="text-sm text-muted-foreground" role="status">
          Loading comments…
        </p>
      ) : "error" in result ? (
        <div className="grid justify-items-start gap-sm">
          <Alert title={result.error} variant="destructive" />
          <Button onClick={load} type="button" variant="outline">
            Reload comments
          </Button>
        </div>
      ) : (
        <>
          {result.comments.length ? (
            <ul className="grid max-h-56 list-none gap-2 overflow-y-auto p-0">
              {result.comments.map((comment) => (
                <li
                  className="rounded-lg border border-border bg-muted/40 p-3 text-sm"
                  key={comment.id}
                >
                  <strong>{comment.memberCreator.fullName}</strong>
                  <p className="mt-1 whitespace-pre-wrap wrap-anywhere">{comment.text}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No comments yet.</p>
          )}
          <form className="grid gap-2" onSubmit={post}>
            <Label htmlFor="trello-comment">New comment</Label>
            <Input
              className="min-h-16 resize-y"
              disabled={pending}
              id="trello-comment"
              maxLength={1000}
              onChange={(event) => setText(event.target.value)}
              rows={2}
              textarea
              value={text}
            />
            <Button className="justify-self-start" disabled={pending || !text.trim()} type="submit">
              Post comment
            </Button>
          </form>
        </>
      )}
    </section>
  );
}

export function TrelloCardDialog({
  action,
  card,
  lists,
  comments,
  reload,
  closeHref,
}: DialogProps) {
  const { submit, pending, error } = useBoardCommand(action);
  const router = useRouter();
  const origin = useContext(CardOrigin);
  useEffect(
    () => () => {
      const link = origin?.current;
      if (link) requestAnimationFrame(() => link.focus());
    },
    [origin],
  );
  function close() {
    if (origin?.current?.id === `trello-card-${card.id}`) router.back();
    else router.replace(closeHref);
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (
      (
        await submit({
          cardId: card.id,
          desc: String(form.get("description")),
          name: String(form.get("name")),
          type: "editCard",
        })
      ).ok
    )
      close();
  }
  async function remove() {
    if (
      window.confirm(`Permanently delete “${card.name}”?`) &&
      (await submit({ cardId: card.id, type: "deleteCard" })).ok
    )
      router.replace(closeHref);
  }
  return (
    <Dialog
      onOpenChange={(visible) => {
        if (!visible && !pending) close();
      }}
      open
    >
      <DialogContent description={card.name} title="Card details">
        {error && <Alert title={error} variant="destructive" />}
        <form className="grid gap-2" onSubmit={save}>
          <Label htmlFor="trello-name">Name</Label>
          <Input
            defaultValue={card.name}
            disabled={pending}
            id="trello-name"
            maxLength={100}
            name="name"
            required
          />

          <Label htmlFor="trello-description">Description</Label>
          <Input
            defaultValue={card.desc}
            disabled={pending}
            id="trello-description"
            maxLength={1000}
            name="description"
            rows={3}
            textarea
          />

          <Button disabled={pending} type="submit">
            Save changes
          </Button>
          <Button disabled={pending} onClick={remove} type="button" variant="destructive">
            Delete card
          </Button>
        </form>
        <div className="grid gap-2">
          <Label htmlFor="trello-move">Move to list</Label>
          <SelectField
            disabled={pending}
            id="trello-move"
            onValueChange={(value) => submit({ cardId: card.id, listId: value, type: "moveCard" })}
            value={card.idList}
          >
            {lists.map((list) => (
              <SelectItem key={list.id} value={list.id}>
                {list.name}
              </SelectItem>
            ))}
          </SelectField>
        </div>
        <CardComments
          cardId={card.id}
          comments={comments}
          pending={pending}
          reload={reload}
          submit={submit}
        />
      </DialogContent>
    </Dialog>
  );
}
