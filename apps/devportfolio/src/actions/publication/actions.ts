import {
  changePublicationAction,
  changePublicationScheduleAction,
  loadPublicationAction,
  loadPublicationScheduleAction,
} from "@/actions/editor/actions";

export const publicationActions = {
  change: changePublicationAction,
  changeSchedule: changePublicationScheduleAction,
  load: loadPublicationAction,
  loadSchedule: loadPublicationScheduleAction,
};
