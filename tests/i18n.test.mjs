import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const ar = JSON.parse(await readFile('src/i18n/ar.json', 'utf8'));
const en = JSON.parse(await readFile('src/i18n/en.json', 'utf8'));

test('Arabic and English have the same keys, none empty', () => {
    assert.deepEqual(Object.keys(ar).sort(), Object.keys(en).sort());
    for (const k of Object.keys(en)) assert.ok(ar[k].trim() && en[k].trim(), k);
});

test('every category has a label and a description', () => {
    for (const c of ['alkali', 'alkaline', 'transition', 'post', 'metalloid', 'nonmetal', 'halogen', 'noble', 'lanthanide', 'actinide', 'unknown']) {
        assert.ok(en[`cat.${c}`] && en[`info.${c}`], c);
    }
});
