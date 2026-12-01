- Store a membership applicant's coach/trainer-network intent separately from public map consent, because joining the network must not imply public listing.

- Donation receipts are generated client-side with pdf-lib and numbered via a role-checked database function, because numbering must be sequential and never repeat.
- Admin areas live under src/routes/_authenticated and check the `vorstand` role from public.user_roles, because roles must never come from user-editable data.
- Keep public statute reading text in a dedicated browser-safe component, separate from signed document assets; this permits inline reading without exposing signatures or losing membership form entries.
