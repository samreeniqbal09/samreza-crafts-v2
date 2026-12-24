# Samreza Art & Crafts tasks

| Task | Status | Owner |
| --- | --- | --- |
| Approve the prototype, design system and proposal | Complete | Adnan Khan |
| Create the new repository and grant collaborator access | Complete | Samreen Iqbal |
| Port storefront to React and add dedicated product pages | Complete | Codex |
| Approve the new logo, banner and navigation | Complete | Adnan Khan |
| Build shareable collection pages | Proposed | Samreen Iqbal |
| Confirm actual catalogue, pricing, stock and delivery rules | Pending | Unassigned |
| Build catalogue management, guest checkout and order tracking | Pending | Unassigned |
| Add manual payment verification and inventory controls | Pending | Unassigned |
| Extend customer accounts, reporting and gift quotations | Planned | Unassigned |
| Build the bracelet studio and catalogue-based GiftAI | Planned | Unassigned |
| Test backup restoration, deploy and hand over the project | Planned | Unassigned |

Adnan assigns the next tasks. Record decisions and open questions in [HANDOFF.md](HANDOFF.md).

## Build shareable collection pages

Create a branch from `main`. Give each collection in `app/catalogue.ts` its own URL, such as `/collections/bouquets`. Reuse the existing product grid, filters and approved Samreza styling. Keep the sample catalogue for this task.

### Acceptance criteria

- The desktop Shop menu, mobile menu and collection buttons open the correct collection. All gifts opens the full catalogue.
- Opening a collection link directly or refreshing it shows the same collection and only its products.
- Occasion, budget and sorting controls work within the selected collection. Clearing filters keeps the collection selected. An empty result offers a way to clear filters.
- Product links work, and the bag and wishlist survive navigation between pages. Check the layout at 390 px and 1440 px.
- Run `npm run typecheck` and `npm run build`. Include the results and mobile and desktop screenshots in the pull request.

### Submission

Open a pull request against `main`, request a review from `@webbyadnan` and attach the PR link to this task.
