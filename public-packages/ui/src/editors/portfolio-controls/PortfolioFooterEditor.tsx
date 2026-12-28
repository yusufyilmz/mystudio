"use client";

import { Button } from "../../actions/button";
import { Card } from "../../cards/card";
import { Input } from "../../forms/input";
import { useUiText } from "../../layout/locale";
import { Typography } from "../../typography/typography";
import { SortableList } from "../sortable-list";
import type { FooterLink, PortfolioFooterEditorProps } from "./types";
export function PortfolioFooterEditor({
  description,
  links,
  placeholder,
  onDescriptionChange,
  onLinksChange: updateLinks,
  onAddLink,
  maxLinks,
}: PortfolioFooterEditorProps) {
  const uiText = useUiText("portfolioFooterEditor");

  const byId = new Map(links.map((link) => [link.id, link]));
  function updateLink(id: string, change: Partial<Pick<FooterLink, "href" | "label">>) {
    updateLinks(links.map((link) => (link.id === id ? { ...link, ...change } : link)));
  }

  return (
    <Card asChild layout="plain">
      <section className="grid min-w-0 gap-md p-md sm:p-lg">
        <div className="grid gap-xs">
          <Typography as="h2" variant="h6">
            {uiText("portfolioFooter")}
          </Typography>
          <Typography as="p" className="text-muted-foreground" variant="inherit">
            {uiText("description")}
          </Typography>
        </div>
        <Input
          label={uiText("footerText")}
          maxLength={300}
          onChange={(event) => onDescriptionChange(event.currentTarget.value)}
          placeholder={placeholder}
          rows={3}
          textarea
          value={description}
        />
        <div className="flex flex-wrap items-center justify-between gap-xs">
          <Typography as="h3" className="font-semibold" variant="inherit">
            {uiText("links")}
          </Typography>
          <Button
            disabled={links.length >= maxLinks}
            onClick={onAddLink}
            type="button"
            variant="outline"
          >
            {uiText("addLink")}
          </Button>
        </div>
        {links.length === 0 ? (
          <Typography as="p" className="text-muted-foreground" variant="inherit">
            {uiText("nothingHereYetAdd")}
          </Typography>
        ) : (
          <SortableList
            items={links.map(({ id, label }) => ({
              id,
              label: label || uiText("newItem"),
            }))}
            label={uiText("footerLinks")}
            onChange={(ids) => updateLinks(ids.flatMap((id) => byId.get(id) ?? []))}
            renderContent={(id) => {
              const link = byId.get(id);
              if (!link) return null;
              return (
                <div className="grid min-w-0 gap-sm p-sm">
                  <Input
                    label={uiText("linkLabel")}
                    maxLength={80}
                    onChange={(event) => updateLink(id, { label: event.currentTarget.value })}
                    required
                    value={link.label}
                  />
                  <Input
                    label={uiText("linkUrl")}
                    onChange={(event) => updateLink(id, { href: event.currentTarget.value })}
                    pattern="https?://.+"
                    placeholder="https://example.com"
                    required
                    type="url"
                    value={link.href}
                  />
                  <Button
                    className="justify-self-start"
                    onClick={() => {
                      if (
                        window.confirm(
                          uiText("removeTitleChangesTake", {
                            title: link.label || uiText("item"),
                          }),
                        )
                      ) {
                        updateLinks(links.filter((item) => item.id !== id));
                      }
                    }}
                    size="sm"
                    type="button"
                    variant="destructive"
                  >
                    {uiText("remove")}
                  </Button>
                </div>
              );
            }}
          />
        )}
      </section>
    </Card>
  );
}
