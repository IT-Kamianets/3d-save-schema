# Changesets

Every pull request that changes what the package ships adds a file here (`.changeset/<topic>.md`). Its
text becomes the changelog entry for app developers. See `CONTRIBUTING.md`.

```md
---
'@wawjs/3d-save-schema': patch
---

Describe the change for app developers in one or two sentences.
```

`patch` for fixes and documentation, `minor` for an additive schema change inside the same `schemaVersion`
(a new optional field). `major` only together with a new `schemaVersion` (see `AI.md`). A pull request that only
adds the package needs no changeset.
