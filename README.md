# param-tracer

`param-tracer` reviews URL lists and flags query parameters commonly associated with open redirects or debug and administrative features. Use it to prioritize crawler output, proxy history, or access logs for manual review.

## Checks

- **Open redirects** — redirect-style parameters (`next`, `returnUrl`, `redirect_uri`, `goto`, `continue`, `dest`, …) whose value sends the user to a *different host*. Absolute URLs, protocol-relative values (`//evil.test`), backslash variants (`/\evil.test`) and `javascript:`/`data:` schemes are all caught. Same-host and relative targets are reported as plain `redirect:` for context.
- **Debug switches** — parameters like `debug`, `trace`, `test`, `dev`, `verbose`, `internal`, `admin`.
- **Admin paths** — URLs with an `/admin` path segment.

Parameter names are matched case-insensitively.

## Usage

## Requirements

- Node.js 18 or later

```bash
npm install
npm run build
node dist/app.js --input urls.txt
```

```text
FLAGGED  https://app.example.com/login?next=https://evil.test  [open-redirect:next]
FLAGGED  https://app.example.com/report?debug=true  [debug:debug]
FLAGGED  https://app.example.com/profile?redirect=/dashboard  [redirect:redirect]
ok       https://app.example.com/search?q=test
FLAGGED  https://app.example.com/logout?returnUrl=//evil.test  [open-redirect:returnUrl]
FLAGGED  https://app.example.com/sso?redirect_uri=https://app.example.com/callback  [redirect:redirect_uri]
FLAGGED  https://app.example.com/admin/users?verbose=1  [debug:verbose, admin-path]
```

## Options

- `--input`, `-i` — file with one URL per line (default `urls.txt`; `#` lines are ignored)
- `--json` — print results as JSON
- `--help`, `-h` — show command usage

Unknown options and missing input values are reported as usage errors.

## Exit status

- `0` — no open redirect candidate found, or help was requested
- `1` — at least one open redirect candidate found
- `2` — invalid arguments or the input file could not be read

## Development

```bash
npm test
```

## Note

A flagged parameter is a candidate, not a confirmed vulnerability — the server may validate the target. Confirm by testing, and only against systems you're authorized to assess.

## License

[MIT](LICENSE)
