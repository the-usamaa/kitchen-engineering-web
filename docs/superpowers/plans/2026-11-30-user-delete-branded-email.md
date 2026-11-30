# Delete users and brand every email: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** Admins can remove a user while keeping history, and every outgoing email uses one branded layout.

**Spec:** `docs/superpowers/specs/2026-11-30-user-delete-branded-email-design.md`

## Global Constraints

- Admins only; never yourself; never the last active admin.
- Name is kept; email becomes `deleted-<id>@deleted.invalid`.
- `sendEmail` requires `html`.
- No commit, push or deploy until Usama has reviewed locally.

## Review Focus

- Two admins deleting each other at once: one must fail (same row lock as `updateUser`).
- Saving a stale edit form for a deleted user: must not revive them.
- A user's name containing HTML in an invite: escaped.
- Deleting the same user twice: second call reports they no longer exist.
- An outstanding invite link of a deleted user: no longer works.

### Task 1: Delete a user

**Files:** Modify `src/db/schema/users.ts`, `src/db/queries/users.ts`, `src/db/queries/users.test.ts`, `src/lib/admin/user-actions.ts`, `src/app/admin/(dashboard)/users/[id]/page.tsx`, `src/app/admin/(dashboard)/users/page.tsx`, `src/components/admin/confirm-delete-button.tsx`, `DECISIONS.md`, `docs/01-backend-dashboard.md`. Create `src/db/migrations/0012_*.sql` via `npm run db:generate`.

**Interfaces:**

- `users.deletedAt: dateTime()` nullable.
- `deleteUser(id: number, passwordHash: string): Promise<{ email: string; name: string; role: UserRole } | undefined>`; throws `LastAdminError`.
- `deleteUserAction(id: number): Promise<ActionResult>`; redirects to `/admin/users?deleted=1`.
- `ConfirmDeleteButton` gains `triggerLabel = "Delete"`.

- [ ] Add failing tests in `users.test.ts`: last active admin throws `LastAdminError`; after delete `getUserForAdmin(id)` is undefined, `listUsers` omits them, `isEmailTaken(oldEmail)` is false, sessions empty, reset token unusable, name kept with `deletedAt` set; second `deleteUser` returns undefined; `updateUser` on a deleted id leaves `active` false; concurrent mutual delete leaves one admin.
- [ ] Run `npx vitest run src/db/queries/users.test.ts`; expect FAIL.
- [ ] Add column, generate migration, implement queries (all admin reads and `updateUser` filter `deletedAt IS NULL`); run tests; expect PASS.
- [ ] Action: authorize admin, refuse self, hash a random password, audit `delete` with `{ email, name, role }`.
- [ ] UI: "Delete user" card (hidden for yourself); success `Alert` "User deleted." on the list.
- [ ] Record the decision in `DECISIONS.md` (supersede 2026-10-23 "Deactivate, never delete") and docs/01.

### Task 2: One branded email layout

**Files:** Create `src/lib/email/layout.ts`, `src/lib/email/account-emails.ts`, `src/lib/email/account-emails.test.ts`. Modify `templates.ts`, `send.ts`, `enquiry-notification.ts`, `email.test.ts`, `preview.ts`, `check.ts` if needed, `src/lib/admin/user-actions.ts`, `src/lib/auth/actions.ts`.

**Interfaces:**

- `layout.ts` exports `COLORS`, `escapeHtml`, `oneLine`, `button(href, label, primary)`, `shell({ siteUrl, title, preheader, body, footer })`.
- `account-emails.ts` exports `buildInviteEmail`, `buildAdminResetEmail`, `buildForgotPasswordEmail`, each `(opts: { name: string; link: string; siteUrl: string }) => { subject: string; text: string; html: string }`. Subjects and wording as today; expiry 72 hours (invite), 30 minutes (resets).
- `Email.html: string` (required).

- [ ] Failing test: for each builder, `html` contains `/brand/logo-light.png`, the escaped link twice or more (button and fallback), the expiry; a name `<b>x</b>` appears only escaped; `text` contains the link.
- [ ] Run it; expect FAIL.
- [ ] Move the shell into `layout.ts` (re-export `escapeHtml` from `templates.ts`), write builders, wire the three senders, require `html`, remove `buildEnquiryNotification` and its tests.
- [ ] Extend `preview.ts` with `invite.html`, `admin-reset.html`, `forgot-password.html`.
- [ ] Run `npx vitest run src/lib/email`; expect PASS.

### Task 3: Verify

- [ ] `npm run db:migrate`, then `npm run check`; expect all pass.
- [ ] `npm run email:preview`; view the account emails.
- [ ] Browser: delete a throwaway user on the local dashboard.
