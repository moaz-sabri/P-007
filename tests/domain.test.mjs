import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stateAt, sliderToK, kToSlider, sublimes, meltTarget, boilTarget, ROOM } from '../src/js/domain/state.js';
import { evaluate, buildCompound } from '../src/js/ui/combine.js';

const json = async (p) => JSON.parse(await readFile(p, 'utf8'));
const elements = await json('public/data/elements.json');
const reactions = await json('public/data/reactions.json');
const by = (s) => elements.find((e) => e.symbol === s);

test('states at room temperature', () => {
    assert.equal(stateAt(by('Fe'), ROOM), 'solid');
    assert.equal(stateAt(by('Hg'), ROOM), 'liquid');
    assert.equal(stateAt(by('O'), ROOM), 'gas');
});

test('carbon sublimes and has no melt target', () => {
    assert.ok(sublimes(by('C')));
    assert.equal(meltTarget(by('C')), null);
    assert.equal(stateAt(by('C'), boilTarget(by('C'))), 'gas');
});

test('slider is the inverse of the temperature scale', () => {
    for (const v of [0, 100, 500, 1000]) assert.equal(kToSlider(sliderToK(v)), v);
});

test('combining: noble gas, diatomic molecule, known reaction', () => {
    assert.equal(evaluate(by('He'), by('O'), reactions).type, 'none');
    assert.equal(evaluate(by('O'), by('O'), reactions).type, 'molecule');
    const water = reactions.reactions.find((r) => r.result === 'H2O');
    assert.equal(buildCompound(water).tag, 'compound');
    assert.notEqual(evaluate(by('H'), by('O'), reactions).type, 'none');
});
