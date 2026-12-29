"use client";

import { useMessages } from "@internal/config/i18n/react";

import { TrelloLoading } from "@/features/trello/TrelloStates";

export default function LoadingCard() {
  return <TrelloLoading layout="inline" title={useMessages().studio.trelloPages.cardLoading} />;
}
