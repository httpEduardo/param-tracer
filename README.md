# param-tracer

Scans a list of URLs and highlights query parameters that often lead to **open redirects** or expose **debug/privileged behaviour**. Handy for triaging crawler output, proxy history or access logs before manual testing.

## Checks

- **Open redirects** — redirect-style parameters (`next`, `returnUrl`, `redirect_uri`, `goto`, `continue`, `dest`, …) whose value sends the user to a *different host*. Absolute URLs, protocol-relative values (`//evil.test`), backslash variants (`/\evil.test`) and `javascript:`/`data:` schemes are all caught. Same-host and relative targets are reported as plain `redirect:` for context.
- **Debug switches** — parameters like `debug`, `trace`, `test`, `dev`, `verbose`, `internal`, `admin`.
- **Admin paths** — URLs with an `/admin` path segment.

Parameter names are matched case-insensitively.

## Usage

Requires Node.js 18+.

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

Options:

- `--input`, `-i` — file with one URL per line (default `urls.txt`; `#` lines are ignored)
- `--json` — print results as JSON

The process exits with `1` when an open redirect candidate is found, `2` if the input can't be read, and `0` otherwise.

## Development

```bash
npm test
```

## Note

A flagged parameter is a candidate, not a confirmed vulnerability — the server may validate the target. Confirm by testing, and only against systems you're authorized to assess.

## License

[MIT](LICENSE)
