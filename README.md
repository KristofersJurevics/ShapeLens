# ShapeLens

Catch potential compatibility problems before shipping a JSON API. Compare a saved baseline with a fresh response locally, then run the same check in CI. No runtime dependencies or telemetry.

## Try it

Open index.html alongside engine.js in a modern browser. Replace the demo with two pasted responses or import files. Compare, filter by impact and export the full report. Reports include field names and types, so review them before sharing.

## Command line

Use Node.js 22 or 24 from the repository root. The CLI accepts UTF-8 JSON files with or without a leading byte order mark.

    node cli.js examples/v1.json examples/v2.json > report.json

The demo intentionally exits 1. The ID became a string and customer.email disappeared. An empty tags array needs review and currency is new. Exit 0 means no breaking findings. Exit 2 means input or execution failed. For a release check, replace the examples with your fixtures and let the CI runner propagate the exit code.

## How to interpret a report

- Breaking flags missing fields or newly observed types, including null.
- Review flags a narrower type union or missing array evidence.
- Added marks new fields. Strict clients might reject these.
- Paths start at $ and use [] for all array elements. Changed containers are reported once when a whole branch disappears.

These are sample-based heuristics. Arrays merge all observed keys and types, so occasional missing fields can go unnoticed. Values, enum constraints, ordering, integer precision and required fields are outside scope. Use representative fixtures and review findings against your API contract. Inputs are parsed in memory with a nesting limit of 150.

See [CONTRIBUTING.md](CONTRIBUTING.md) for starter tasks and tests. Licensed under Apache-2.0.
