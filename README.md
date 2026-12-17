# 3d-save-schema

The engine-independent envelope of a game save, as JSON Schema 2020-12 (`save.schema.json`).

An envelope holds `schemaVersion`, `gameId`, `slotId`, `savedAt`, `payloadVersion` and a game-owned `payload`. The schema never describes the payload, so any runtime can read the envelope, but only the game knows what is inside.

`examples/` has a valid save. The Unity adapter is [`3d-unity-save`](../3d-unity-save).

### Install and use from npm

The schema is published as the npm package [`@wawjs/3d-save-schema`](https://www.npmjs.com/package/@wawjs/3d-save-schema). The package ships JSON only (no code): `save.schema.json`, the example, and the docs. Its version is `<schemaVersion>.x.y`: the schema is `schemaVersion` 1, so the package major is 1 (package `1.0.0` carries `schemaVersion` 1). The `$id` is not changed.

```sh
npm install @wawjs/3d-save-schema
```

In Node (ESM) with Ajv 2020-12:

```js
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import saveSchema from '@wawjs/3d-save-schema/save.schema.json' with { type: 'json' };

const ajv = new Ajv2020({ strict: true, allErrors: true });
addFormats(ajv);

const validate = ajv.compile(saveSchema);
if (!validate(document)) console.error(validate.errors);
```

In a bundler (Vite, webpack, esbuild) the same import works: JSON modules with the `type: 'json'` import attribute are supported, and nothing needs `require`. The example is exported too: `@wawjs/3d-save-schema/examples/hippodrome-default.json`. Unity and other runtimes keep linking to the file in this repository. See [`AI.md`](AI.md) for coding agents and [`BREAKING.md`](BREAKING.md) for changes that need action.

### Status

v1 draft: one envelope, one example.

### Roadmap

- Invalid fixtures and a validation script.
- Optional integrity fields (checksum) if cloud sync needs them.
