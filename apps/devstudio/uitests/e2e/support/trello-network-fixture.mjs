// Loaded only by the fixture-backed Studio process. No request reaches Trello.
const fetchUpstream = globalThis.fetch;
const boardId = "a".repeat(24);
const failedBoardId = "c".repeat(24);
const listId = "d".repeat(24);
const cardId = "b".repeat(24);
const dateLastActivity = "2026-12-29T12:00:00Z";

const board = {
  closed: false,
  dateLastActivity,
  desc: "",
  id: boardId,
  name: "Fixture roadmap",
  shortLink: "FixtureA",
};
const failedBoard = {
  ...board,
  id: failedBoardId,
  name: "Fixture unavailable board",
  shortLink: "FixtureB",
};
const list = { closed: false, id: listId, idBoard: boardId, name: "In progress", pos: 1000 };
const card = {
  closed: false,
  dateLastActivity,
  desc: "Review the next milestone.",
  id: cardId,
  idBoard: boardId,
  idList: listId,
  labels: [],
  name: "Milestone review",
  pos: 1000,
};

const reads = new Map([
  ["/1/members/me/boards", [board, failedBoard]],
  [`/1/boards/${boardId}/cards`, [card]],
  [`/1/boards/${boardId}/lists`, [list]],
  [`/1/boards/${failedBoardId}/lists`, []],
  [`/1/cards/${cardId}`, card],
  [`/1/cards/${cardId}/actions`, []],
]);

globalThis.fetch = async (input, init) => {
  const request = input instanceof Request ? input : undefined;
  const url = URL.parse(request?.url ?? input);
  if (url?.origin !== "https://api.trello.com") return fetchUpstream(input, init);

  if ((init?.method ?? request?.method ?? "GET").toUpperCase() !== "GET") {
    return Response.json({ message: "Trello fixtures are read-only." }, { status: 405 });
  }

  if (url.pathname === `/1/boards/${failedBoardId}/cards`) {
    return Response.json({ message: "Fixture cards unavailable." }, { status: 503 });
  }

  if (!reads.has(url.pathname)) {
    return Response.json({ message: "Unknown Trello fixture." }, { status: 404 });
  }

  return Response.json(reads.get(url.pathname));
};
