import type { StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { getMessages } from "@internal/config/i18n";
import { PageFrame } from "@mystudio/ui/page-shell";
import { StudioPage } from "@mystudio/ui/studio";

import { TrelloLoadError, TrelloLoading } from "./TrelloStates";

export default { title: "App/Trello/Route Recovery" };
type Story = StoryObj;

const boardHref = "/studio/trello/boards/aaaaaaaaaaaaaaaaaaaaaaaa";
const cardHref = `${boardHref}/cards/bbbbbbbbbbbbbbbbbbbbbbbb`;
const copy = getMessages("tr").studio.trelloPages;

export const BoardUnavailable: Story = {
  globals: { viewport: { isRotated: false, value: "phone" } },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 1, name: copy.boardLoadError }),
    ).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Tekrar dene" })).toHaveAttribute(
      "href",
      boardHref,
    );
  },
  render: () => (
    <PageFrame footer={<footer>MyStudio</footer>} header={<header>Studio</header>}>
      <TrelloLoadError
        description={copy.boardLoadHelp}
        layout="page"
        locale="tr"
        retryHref={boardHref}
        title={copy.boardLoadError}
      />
    </PageFrame>
  ),
};

export const CardPending: Story = {
  render: () => (
    <StudioPage title="Roadmap" width="2xl">
      <TrelloLoading layout="inline" title={copy.cardLoading} />
    </StudioPage>
  ),
};

export const CardUnavailable: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1, name: "Roadmap" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Tekrar dene" })).toHaveAttribute(
      "href",
      cardHref,
    );
  },
  render: () => (
    <StudioPage title="Roadmap" width="2xl">
      <TrelloLoadError
        layout="inline"
        locale="tr"
        retryHref={cardHref}
        title={copy.cardLoadError}
      />
    </StudioPage>
  ),
};
