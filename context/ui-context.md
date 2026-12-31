# UI context

## Implemented

The home page uses Comparison.jsx and comparison.css for category switching, two to four selections, grouped specification rows, sticky headings, source links, difference filtering and optional point contributions. The status card below is at /status.

[React entry point](../client/src/main.jsx) renders a centered development status card with an Express row, a MongoDB row and a Check again button. The initial request has a five-second timeout. The page uses an aria-live region and disables retry while checking.

[Global styles](../client/src/index.css) use a pale #f4f7f6 background and #142d30 text. Tailwind provides white cards, rounded corners and teal actions. Lucide supplies icons.

## Planned comparison experience

- Discovery page with category controls, search and a selection tray. Show why comparison is disabled when fewer than two items are selected.
- Comparison table with a sticky feature column, visible units and a differences-only toggle. Use text labels alongside color. Represent unknown values with an em dash.
- Show rupees using en-IN formatting after dividing paise by 100. Keep booleans readable as Yes and No.
- Label priority sliders, expose their current values and allow reset. Prevent stale requests from replacing newer results.
- A shared view should show the snapshot date and explain that anyone with the link can view it.

Check at 375 px and desktop widths. Keep horizontal scrolling inside the table. Test keyboard focus, slow requests, empty results and retries.
