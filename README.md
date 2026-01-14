# Param Tracer

Param Tracer reviews URL lists and flags parameters often abused in open redirects or debug paths.

## Quick start

```bash
npx tsc --project tsconfig.json
node dist/app.js --input urls.txt
```

## Output

Each URL is tagged with suspicious parameter names and risky values.
