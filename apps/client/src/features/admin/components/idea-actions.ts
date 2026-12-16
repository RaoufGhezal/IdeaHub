import type { AdminIdea } from "../services/admin.service";

export type ActionKey =
  | "approve"
  | "reject"
  | "feature"
  | "unfeature"
  | "unpublish"
  | "archive"
  | "restore";

export interface IdeaAction {
  key: ActionKey;
  label: string;
  tone: "primary" | "success" | "default" | "danger";
}

const ACTIONS: Record<ActionKey, IdeaAction> = {
  approve: { key: "approve", label: "Approve", tone: "primary" },
  reject: { key: "reject", label: "Reject", tone: "danger" },
  feature: { key: "feature", label: "Feature", tone: "default" },
  unfeature: { key: "unfeature", label: "Unfeature", tone: "default" },
  unpublish: { key: "unpublish", label: "Unpublish", tone: "default" },
  archive: { key: "archive", label: "Archive", tone: "default" },
  restore: { key: "restore", label: "Restore", tone: "default" },
};

export const SHORTCUTS: Record<ActionKey, string> = {
  approve: "A",
  reject: "R",
  feature: "F",
  unfeature: "F",
  archive: "E",
  unpublish: "U",
  restore: "U",
};

export function actionsFor(idea: AdminIdea): {
  primary?: IdeaAction;
  more: IdeaAction[];
} {
  switch (idea.status) {
    case "pending":
      return {
        primary: ACTIONS.approve,
        more: [ACTIONS.reject, ACTIONS.archive],
      };
    case "approved":
      return {
        primary: idea.isFeatured ? ACTIONS.unfeature : ACTIONS.feature,
        more: [ACTIONS.unpublish, ACTIONS.archive],
      };
    case "rejected":
      return { primary: ACTIONS.approve, more: [ACTIONS.archive] };
    case "archived":
      return { primary: ACTIONS.restore, more: [ACTIONS.approve] };
  }
}
