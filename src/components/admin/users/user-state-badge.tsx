const STYLES = {
  active: "bg-success-surface text-success",
  invited: "bg-surface-muted text-primary",
  inactive: "bg-surface-muted text-muted line-through",
} as const;

const LABELS = { active: "Active", invited: "Invited", inactive: "Deactivated" } as const;

export type UserState = keyof typeof STYLES;

/** Invited = active but never signed in (still has to set a password). */
export function userState(user: { active: boolean; lastLoginAt: Date | null }): UserState {
  if (!user.active) return "inactive";
  return user.lastLoginAt ? "active" : "invited";
}

export function UserStateBadge({ state }: { state: UserState }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${STYLES[state]}`}>
      {LABELS[state]}
    </span>
  );
}
