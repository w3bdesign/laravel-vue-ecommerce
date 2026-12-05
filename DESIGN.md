# Design: Hyllekant

The shelf edge of a Nordic electronics store, rendered as an interface. Products hang from an anthracite **price rail** on white **tags**; prices sit in **yellow price fields**; signal red is reserved for the mark and the one primary action per surface. Source of truth for tokens: `resources/css/app.css` (`@theme`). Direction contract: `.impeccable/surfaces/resources-js-pages-index-vue.md`.

## Grammar

| Element | Meaning | Implementation |
| --- | --- | --- |
| Shelf | Page ground | `bg-shelf` (`#f3f4f2`), `shelf-deep` for recessed areas |
| Rail | Structure: header, footer, table heads, aisle cards, the bar under photos | `rail` utility (`#1d1f21` + inset edge highlight + short drop shadow); add `.on-rail` so focus rings turn yellow |
| Tag | A product or a unit of content | `bg-tag` white, 1px `rule` border, `rounded-tag` (2px), category colour strip on top |
| Price field | Every price, the cart count, the order total | `bg-price` (`#ffe600`) with `ink` text, big number plus small currency symbol (`Price.vue`) |
| Signal | Brand mark and primary action only (Add To Cart, Submit order) | `bg-signal` `#e2231a`, hover `signal-deep` |

Never use yellow or red for decoration. Nothing else gets a price field.

## Colour

- Ink scale: `ink` `#141516` (text), `ink-soft` `#4a4d50` (secondary), `ink-faint` `#6b6f73` (placeholders and meta; still passes AA on white and shelf), `rule` `#d5d8d3` (borders, the default border colour).
- State: `ok` `#1d7a46` (completed step), `signal-deep` for error text.
- Category lines (a strip on tags, a square in tables, a top bar on aisle cards; never text colour): ultrabooks `#2f7dd1`, creator `#8a4fd8`, gaming `#1f9d55`, business `#0f6f78`, everyday `#e8780c`. Mapped in `resources/js/data/categories.js` (`lineColor`).
- Light theme only: a shop shelf is lit. `theme-color` is the rail colour.

## Type

One family, **Archivo Variable** (self-hosted, width axis), in three voices:

- `font-condensed` (stretch 78%), heavy weight: page titles and display headings ("Laptops, priced at the shelf edge.").
- `font-expanded` (stretch 118%), bold: section and card headings, the wordmark.
- Normal width: body, specs, forms.

Numbers are tabular everywhere (set on `html`), so prices and specs line up in columns. Headings use `text-wrap: balance`.

## Components

- `ShelfTag`: photo, then rail, then the hanging tag (heading link, spec summary, price, category, Add To Cart). Listing pages only (`ShowAllProducts`). `featured` switches to a horizontal layout on sm+.
- `ProductCarousel`: the home hero. One slide at a time on a scroll-snap track (`#hero-carousel`); every slide is the same size: fixed-height `ProductStage`, rail, then a fixed-height caption (h2 name, md price field, category strip). The featured `aurora-air-13` comes first; slides link to the product page. Prev/next wrap around, dots on sm+, an "n / N" counter on mobile, Left/Right keys on the focused track.
- `ProductStage`: a fixed-size photo frame. The whole photo (`ProductImage fit="contain"`) sits over a blurred, cover-cropped copy of itself, so portrait and landscape shots fill the same box uncropped. Used by the carousel and the product page.
- Product page (`SingleProduct`): chevron breadcrumb (Home › All laptops › Category › Name). Left 7/12: "Item no." line and a 4:3 `ProductStage`. Right 5/12: category chip (colour square, not a link), condensed h1, one-line spec summary, xl price field, a dashed "ticket" "Demo store" panel with true facts only (test card, server-side price check, max 10 per order), full-width Add To Cart, in-cart line. Then a 2px ink rule, "About this laptop" and the "Product data sheet" as a bordered `dl`. No reviews, stock or shipping.
- `Price`: screen readers get the formatted string; the visual is an aria-hidden split number and symbol. Sizes sm/md/lg/xl.
- `BaseButton` / `buttonClass(variant, size)`: variants primary (signal), secondary (ink), outline. Sizes sm/md/lg. Renders a `router-link` when `to` is set. Use `buttonClass` for non-button elements such as the FormKit submit, so button styling isn't copied.
- `BasePageTitle`: the condensed h1 with a rule below, and an actions slot. It also sets the document title.
- `RangeTable`: rail header, sticky model column, category squares, price fields. This is the comparison surface.
- `CartTag`: a white tag in the header with a yellow count chip, announced through `aria-live`.
- `Search`: an ARIA combobox and listbox; "/" focuses it.
- `MobileMenu`: a teleported dialog with a focus trap. Escape or a route change closes it.
- `CartSummary`, `OrderForm`, `OrderCheckout`: a numbered step card with an outline when active and a green check when done. The test-card aside uses a dashed border (a "ticket" voice reserved for demo information).
- FormKit is styled in `app.css` (`@layer components`): 1px `ink-faint` borders, a 2px ink ring on focus, a signal border and message when invalid.

## Motion

- **Signature:** the "In cart ×n" stamp (`animate-stamp`, 260ms, `ease-out-expo`, settles at -4°) re-plays on every quantity change. `ShelfTag`s on listing pages swing at most 0.8° on hover or focus.
- `ProductCarousel` never autoplays. Button, dot and key navigation scroll smoothly, or instantly (`behavior: 'auto'`) under reduced motion.
- Everything else is colour and border transitions of 150ms or less.
- `prefers-reduced-motion: reduce` turns all animation and transition durations down to 1ms.

## Accessibility floor

- Visible 3px focus outline (ink on light surfaces, yellow on the rail).
- Skip link to `main#main`.
- One h1 per page; headings in order.
- Labelled search and form fields; a real `<button>` for every action.
- Images in tags are `aria-hidden` duplicates of the heading link (`tabindex=-1`).
- Demo honesty is permanent: a yellow strip under the header and the footer copy both say "fictional laptops, test payments only".
