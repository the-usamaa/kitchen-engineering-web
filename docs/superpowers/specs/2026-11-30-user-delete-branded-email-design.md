# Delete users, and brand every email

Date: 2026-11-30. Small change. Status: awaiting approval.

## Intent

- Admins need to remove people from the dashboard, not only deactivate them.
- Every email the website sends should look like Kitchen Engineering.

## 1. Delete a user

**Approaches:** (a) soft delete, keeping a hidden row so past actions stay attributed; needs a migration. (b) Hard delete; no migration, but history loses its author. **Chosen: (a)** (Usama). This replaces the 2026-10-23 "deactivate, never delete" decision; record that in DECISIONS.md and docs/01.

- Migration: nullable `users.deleted_at`.
- Delete sets `deleted_at`, `active = false`, replaces the password hash and swaps the email for a unique placeholder (`deleted-<id>@deleted.invalid`), so the address can be invited again. Name is kept. Sessions and reset links are removed. All in one transaction.
- Deleted users never appear in the list, the edit page or any user action, and cannot sign in or be restored from the dashboard.
- Admins only. Not yourself. Not the last active admin (same lock as today).
- Audit entry: action `delete`, with the original email, name and role.
- UI: a "Delete user" card on the edit page with a confirm dialog naming the person, then back to the list with a success message.
- Deactivate stays as it is, for temporary removal.

## 2. Branded emails

**Approach:** move the existing enquiry-email shell (dark header with logo, red rule, buttons, footer) into one shared layout and use it for every email. One sensible way: a second design or a third-party template tool would only add drift or a dependency.

- `src/lib/email/layout.ts`: shell, button, escaping, shared colours.
- Invite, admin-triggered reset and "forgot password" get HTML versions with a button, the expiry time, and the plain link as a fallback. Plain-text parts stay.
- Enquiry emails look the same as now, built on the shared layout.
- `sendEmail` requires `html`, so an unbranded email fails typecheck.
- Remove the unused plain-text `buildEnquiryNotification` and its tests (keep the type).
- `npm run email:preview` also writes the invite and reset emails.
- The logo loads from `NEXT_PUBLIC_SITE_URL`, so it shows in a real inbox only when that points to a public host.

## Non-goals

Restoring deleted users, bulk delete, editing email wording from the dashboard.

## Checks

Tests for the delete rules (self, last admin, email reuse, hidden from list) and the new templates (escaping, link present); typecheck, lint, build; local review in the browser and email previews. No push or deploy before Usama reviews.
