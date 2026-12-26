# Samreza Art & Crafts

Adnan Khan leads the project with Samreen Iqbal. The active repository is [samreza-crafts-v2](https://github.com/samreeniqbal09/samreza-crafts-v2). The approved HTML prototype and proposal establish the visual direction. The current brand is **Samreza Art & Crafts**. Use the supplied logo in [public/samreza.png](public/samreza.png).

## Current build

Next.js App Router, React and TypeScript. The homepage, collections and eight sample gift pages share a shopping session. The bag and wishlist survive refreshes in the same tab. The session stores product IDs, quantities, selected options and gift notes. Prices come from the current catalogue. Checkout contact details and reference photos stay in memory only.

Customers can save a gift from its product page, edit gift details in the bag and review an itemized subtotal before checkout. Custom requests accept up to three JPEG, PNG or WebP reference photos of up to 5 MB each. The catalogue is illustrative. Checkout and custom requests end at a local preview.

The approved design uses Lora headings, DM Sans controls and Playfair Display product names. The deep green announcement strip has ivory text, a torn-paper edge and a link to shop by occasion. The mobile menu uses a common type treatment for all main choices. Keep the design responsive and respect reduced-motion preferences.

## Next milestone

Confirm the catalogue, product photos, variants, delivery rules and payment details with the business. Implement the first complete guest order using Supabase, server-side validation and row-level access controls. Save purchased prices and selections with each order. Confirm stock in a database transaction and restrict bank transfer verification to authorized staff.

Track ownership and progress in [TASKS.md](TASKS.md).
