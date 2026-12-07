# Accessibility checks

Run these on every page a change touches, before opening a pull request. They check the change against WCAG 2.2 Level AA. They don't replace a full review or testing by people who use assistive technology every day.

Use the production build (the `preview:a11y` script serves one) or a published preview, not only the development server, which can add its own tools to the page. Check light and dark modes.

## 1. Automated scan

Start the local preview with axe included:

```bash
npm run preview:a11y   # builds the site and serves it, with axe at /search-pipeline-and-tracker/axe.min.js
```

The site is one page, at <http://localhost:4321/search-pipeline-and-tracker/> (if port 4321 is busy, the preview picks the next free one and prints it). Check it in each of the [states to scan](#states-to-scan) below. Run this in the browser console, or with the browser's JavaScript tool, in light and then dark mode:

```js
await new Promise((resolve, reject) => {
  const script = document.createElement('script');
  script.src = '/search-pipeline-and-tracker/axe.min.js';
  script.onload = resolve;
  script.onerror = reject;
  document.head.appendChild(script);
});
const result = await axe.run(document, {
  runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
});
({ violations: result.violations.map((v) => `${v.id}: ${v.help}`), needsReview: result.incomplete.map((v) => v.id) });
```

The site is served under `/search-pipeline-and-tracker/`, so the script address needs that prefix: `/axe.min.js` alone returns 404. Only the local preview has axe; published previews and the live site don't. `scripts/preview-a11y.mjs` copies it into `dist/` and deletes it when the preview stops (Ctrl+C), so a later `npm run preview` doesn't serve it. Fix every violation. Look at each "needs review" item by hand. Automated tools catch only some problems, so continue with the checks below.

### States to scan

Some parts of the page appear only in certain states, and axe checks only what is on the page when it runs. Scan each of these in light and dark mode:

1. **No data:** a fresh page with nothing saved. If something is saved, run `localStorage.removeItem('spt.library')` in the console and reload.
2. **Sample data:** choose "Try it with sample data". The "You haven't saved a backup yet" banner appears.
3. **Status line with text:** run `document.querySelector('#status').textContent = 'Test message'` in the console, then run the scan straight away. The page clears the status line after 8 seconds.
4. **Load-error banner:** run `localStorage.setItem('spt.library', '{not json')` in the console and reload. The red "couldn't be read" banner appears. Afterwards, run `localStorage.removeItem('spt.library')` and reload to clean up.

### Known "needs review" items

- None yet. The scan on 6 December 2026 ([Issue #20](https://github.com/natalia-builds/search-pipeline-and-tracker/issues/20)), run in all four states above in light and dark mode using axe-core 4.10.2, reported no violations and no "needs review" items.

## 2. Checks by hand

| What to check | How | WCAG |
| --- | --- | --- |
| Structure | One `h1`, headings in order with no skipped levels, lists and tables use real elements, landmarks are labeled | 1.3.1, 2.4.6 |
| Images | Decorative images have `alt=""`; meaningful ones describe what they show | 1.1.1 |
| Page title | Says what the page is | 2.4.2 |
| Contrast | Text 4.5:1 or higher (3:1 for large text), interface parts and focus outlines 3:1 or higher, in light and dark modes | 1.4.3, 1.4.11 |
| Color | Meaning never depends on color alone | 1.4.1 |
| Reflow | No sideways page scrolling at 320px wide (also check 375px) | 1.4.10 |
| Text spacing | Apply the spacing below; nothing is cut off or overlaps | 1.4.12 |
| Zoom | Double the text size at about 640px wide; nothing is cut off and the page doesn't scroll sideways | 1.4.4 |
| Keyboard | Tab through the whole page from the top: everything works, the order makes sense, and nothing traps focus | 2.1.1, 2.1.2, 2.4.3 |
| Focus | Every focused element has a visible outline, and nothing (such as a sticky header) hides it | 2.4.7, 2.4.11 |
| Target size | Links and buttons are at least 24 by 24 pixels, or have that much space around them | 2.5.8 |
| Links | Each link's text says where it goes | 2.4.4 |
| Changing content | Results and errors are announced (`aria-live`); errors are linked to their field and marked `aria-invalid` | 4.1.3, 3.3.1 |
| Consistency | Navigation and repeated parts look and work the same on every page | 3.2.3, 3.2.4 |

Text spacing to apply for the 1.4.12 check:

```css
* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
p { margin-bottom: 2em !important; }
```

## 3. Say what was and wasn't tested

In the pull request, list the results by WCAG criterion and say plainly what wasn't tested. Usually that includes screen readers, real phones, browsers other than the one used, and Windows high contrast mode. Never describe a page as fully compliant unless it has had a full review.
