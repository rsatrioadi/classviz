import test from 'node:test';
import assert from 'node:assert/strict';
import { enableLumina } from '../src/app/luminaLayout.js';

function fakeCytoscape() {
	const layouts = new Map();
	return (type, name, extension) => {
		assert.equal(type, 'layout');
		if (extension) layouts.set(name, extension);
		return layouts.get(name);
	};
}

for (const name of ['lumina', 'substructure-layout']) {
	test('enables Lumina with registered name ' + name, async () => {
		const cy = fakeCytoscape();
		const option = { disabled: true };
		const registrar = cytoscape => cytoscape('layout', name, function Layout() {});
		assert.equal(await enableLumina(cy, option, async () => ({ default: registrar })), true);
		assert.equal(option.value, name);
		assert.equal(option.disabled, false);
	});
}

test('does not reload an already registered layout', async () => {
	const cy = fakeCytoscape();
	cy('layout', 'lumina', function Layout() {});
	const option = {};
	assert.equal(await enableLumina(cy, option, async () => {
		assert.fail('should not load a registered extension');
	}), true);
	assert.equal(option.value, 'lumina');
});

test('recognizes an extension that registers itself during import', async () => {
	const cy = fakeCytoscape();
	const option = {};
	assert.equal(await enableLumina(cy, option, async () => {
		cy('layout', 'lumina', function Layout() {});
		return {};
	}), true);
	assert.equal(option.disabled, false);
});

test('keeps Lumina disabled if import fails or no layout is registered', async () => {
	const cy = fakeCytoscape();
	for (const load of [
		async () => { throw new Error('network error'); },
		async () => ({ default: () => {} }),
		async () => ({}),
	]) {
		const option = {};
		assert.equal(await enableLumina(cy, option, load), false);
		assert.equal(option.disabled, true);
		assert.equal(option.textContent, 'lumina (unavailable)');
	}
});
