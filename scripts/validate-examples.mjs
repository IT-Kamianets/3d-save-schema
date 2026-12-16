// `npm test`: compiles the schema with Ajv 2020-12 (strict) and validates every file under examples/ against it.
// Also checks that the major of the package version equals the schemaVersion of the schema.
//
// Generic: the schema is `<name>.schema.json` at the repository root, named after the package
// (`@wawjs/3d-save-schema` gives `save.schema.json`), its `schemaVersion` is a `const` (or a one-value `enum`) and
// the examples are `examples/*.json`. Nothing else is repo-specific.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = file =>
	JSON.parse(readFileSync(path.join(rootDir, file), 'utf8').replace(/^﻿/, ''));
const pkg = readJson('package.json');
const rootName = pkg.name.replace(/^@wawjs\/3d-/, '').replace(/-schema$/, '');
const schemaFile = `${rootName}.schema.json`;
const errors = [];

const ajv = new Ajv2020({ strict: true, allErrors: true });
addFormats(ajv);

const schema = readJson(schemaFile);
let validate;

try {
	validate = ajv.compile(schema);
	console.log(`${schemaFile}: compiles (Ajv 2020-12, strict).`);
} catch (error) {
	errors.push(`${schemaFile}: ${error.message}`);
}

// The package major is the schemaVersion (an integer). A new schemaVersion is a breaking change and a new package
// major; additive changes inside one schemaVersion are minors, documentation fixes are patches.
// While a changeset is pending the release pull request has not bumped the version yet, so the check waits for it:
// that pull request runs this test again with the bumped package.json.
const pending = readdirSync(path.join(rootDir, '.changeset')).filter(
	f => f.endsWith('.md') && f !== 'README.md',
);
const declared = schema.properties?.schemaVersion;
const documented = declared?.const ?? (declared?.enum?.length === 1 ? declared.enum[0] : undefined);

if (!Number.isInteger(documented)) {
	errors.push(`${schemaFile} has no integer schemaVersion const (or one-value enum).`);
} else if (pending.length) {
	console.log(
		`Version check skipped: ${pending.length} pending changeset(s) will bump ${pkg.version}.`,
	);
} else if (Number(pkg.version.split('.')[0]) !== documented) {
	errors.push(
		`package.json version ${pkg.version} does not match schemaVersion ${documented}: its major must be ${documented} (see AI.md).`,
	);
}

for (const file of readdirSync(path.join(rootDir, 'examples')).filter(f => f.endsWith('.json'))) {
	const example = readJson(`examples/${file}`);

	if (!validate) continue;

	if (validate(example)) {
		console.log(`examples/${file}: valid (schemaVersion ${example.schemaVersion}).`);
		continue;
	}

	for (const e of validate.errors) {
		errors.push(`examples/${file}: ${e.instancePath || '/'} ${e.message}`);
	}
}

if (errors.length) {
	console.error(`\n${errors.length} problem(s):\n- ${errors.join('\n- ')}`);
	process.exit(1);
}

console.log('\nThe schema compiles and all examples are valid.');
