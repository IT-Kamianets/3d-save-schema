# @wawjs/3d-save-schema: guide for coding agents

The engine-independent envelope of a game save of the IT Kamianets 3D Engine (3D ITKP), as JSON Schema 2020-12.
Unity (`3d-unity-save`) and the Three.js packages read the same file, so data written by one loads in the other.
The package ships JSON only: no JavaScript, no types.

## What is in the package

| Path | What it is |
| ---- | ---------- |
| `save.schema.json` | the schema (`$id` `https://3d.itkamianets.com/schemas/save.schema.json`, `schemaVersion` const 1) |
| `examples/hippodrome-default.json` | a valid example document (`npm test` validates it) |
| `README.md`, `AI.md`, `BREAKING.md` | docs |

Import a file by the export path: `@wawjs/3d-save-schema/save.schema.json` (and `@wawjs/3d-save-schema/examples/hippodrome-default.json`). The schema is a single file
without `$ref`, so compile it with `ajv/dist/2020.js` plus `ajv-formats`. Never rewrite `$id`.

## Validate

```text
npm install
npm test        compiles the schema (Ajv 2020-12, strict), validates every file in examples/,
                checks that the major of the package version equals schemaVersion
```

## Change the schema

The schema file is the source of truth; the Unity C# models and the Three.js types follow it. Its path on GitHub is
linked from the Unity side, so never move or rename it.

- **Additive change** (a new optional field): edit `save.schema.json`, add or extend an example, keep `schemaVersion` at 1.
  Every older document must stay valid. Add a changeset with `minor` (1.0.0 to 1.1.0).
- **Breaking change** (a removed or renamed field, a narrower type): the `schemaVersion` const becomes 2 and the
  package becomes `2.0.0`. Keep the old schema reachable: publish it as `save.v1.schema.json` (copy before the
  change) and export it. Describe the migration in `BREAKING.md`. Documents of the old version no longer validate
  against the new schema, which is why the major changes.
- **Rule:** the package version is `<schemaVersion>.x.y`: its major MUST equal the integer `schemaVersion` of the
  schema. `npm test` checks it, except while a changeset is pending: the release pull request bumps the package,
  so do not bump `package.json` by hand in a feature pull request. Minor and patch are free (additive change,
  documentation and example fixes).
- Releases go through Changesets and a pull request (see `CONTRIBUTING.md`); agents never publish or tag. The
  version in `package.json` is set by hand for the first release only.
- Keep the schema and the examples byte for byte as authored (`.prettierignore` covers them).
- `@wawjs/3d-threejs-save` keeps a copy of `save.schema.json`. After a schema change, update the copy there too.
