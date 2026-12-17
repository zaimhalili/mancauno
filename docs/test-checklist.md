# Mancauno manual acceptance and security checks

Run this checklist against a Supabase staging project after applying all migrations in order and loading `supabase/seed.sql`. Use two ordinary test accounts and fictional profile data; never use real tax or identity details. The SQL migrations must be applied before testing RPC-backed flows.

## Accounts and privacy

- Sign up with valid data; verify the generated codice fiscale is shown correctly for an Italian and a foreign birthplace.
- Reject missing required fields, an invalid birthplace, an already-used email/username, and a mismatched password.
- Sign in, sign out, and complete the password-reset flow using the configured redirect URL.
- As anonymous, verify protected pages and private profile RPCs require sign-in.
- As one authenticated account, verify direct reads do not expose another user's codice fiscale, birth details, phone, or email. Profile pages should expose only their intended public fields.

## Match creation and registration

- Publish a match with no description and with every required field; verify it appears in the feed.
- Reject a blank title, past date, missing time, invalid sport/venue, and capacity below one.
- Add a venue with a valid image, without an image, and with an image URL. Confirm each supplied image previews and appears on the selected venue and match feed. Check that choosing a file clears the URL and entering a URL after choosing a file makes the URL the selected image. Reject unsupported file types and files larger than 5 MB.
- Open a venue image URL that returns an error; verify the feed uses the sport fallback rather than a broken image.
- Join a match, join it again, leave it, and rejoin it. Verify the registration is unique and available capacity changes correctly.
- Fill the last available place from two accounts at nearly the same time. At most one succeeds; capacity never becomes negative.
- Try to join a full, cancelled, or nonexistent match. Verify a friendly error and no database state change.
- Delete a match as its owner; verify it disappears and active registrations are cancelled. Try deleting another user's match and verify denial.

## Social interactions

- Comment on a match without joining it; verify the comment and author profile link appear.
- Reject an empty comment and a comment exceeding 1,000 characters; allow a comment at the limit.
- Delete your own comment and attempt to delete another user's comment.
- React to a post without joining, switch reactions, and remove a reaction. Counts and selected state should update, the current reaction should appear in the comment thread as a reaction activity, and removing it should remove that activity. Each user should have at most one reaction per post.
- Follow and unfollow another user; verify counts and follower/following lists. Self-follow must be rejected.

## Messages and access control

- Open a conversation with another user; send a message with Enter and with the send button.
- Reject empty or over-2,000-character messages; prevent messaging yourself.
- Confirm a participant can load messages, but a signed-in nonparticipant cannot read or send to that chat ID.
- Confirm avatars and profile links appear in the inbox and conversation.

## PWA and responsive UI

- Build and preview on localhost; verify manifest, install prompt, icons, and standalone launch.
- Reload while offline: the app shell should open, while Supabase-backed data should report that a connection is needed rather than showing stale or invented data.
- Check the feed, match dialog, profile, inbox, and chat at narrow mobile width and desktop width; confirm no horizontal overflow and all controls remain reachable.
- Verify the selected light/dark theme persists after reload. Trigger authentication, feed, match, profile, and chat errors and confirm they are logged to the browser console without appearing in the interface. Confirm success notices appear at the top center and dismiss automatically.

## Current automated checks

`npm run lint`, `npm test`, and `npm run build` are the local automated checks. The current unit tests cover codice fiscale calculation and user-facing database errors; the acceptance cases above still require an authenticated staging project and have not been run automatically.
