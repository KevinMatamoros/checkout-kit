# Decks

| File | Edition | Slides |
|---|---|---|
| `Git-Beyond-the-Basics-II-Workflows.pptx` | **Workflow-focused** — 13 of the 30 minutes on Actions | 17 |
| `Git-Beyond-the-Basics-II.pptx` | Balanced — even coverage across the six stops | 17 |

Both are 16:9 and carry **speaker notes on every slide — in Spanish**: the narration,
what to demo, and what to ask the room. Open the notes pane before presenting.

The matching scripts, also in Spanish, are in [`../docs/`](../docs). Pick an edition
there first — the comparison table explains when each one fits.

## Regenerating

The decks are generated, not hand-edited, so a change to the palette or a fix to one
slide is a code change rather than 17 manual edits:

```bash
npm install pptxgenjs      # not a dependency of checkout-kit itself
node slides/build-deck-workflows.cjs
```

The generators are `.cjs`, not `.js`: this package is `"type": "module"`, so a plain
`.js` file would be loaded as ESM and `require()` would fail.

Edit the generator, re-run it, and check the result before presenting.
