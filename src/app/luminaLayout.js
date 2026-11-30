// Register the optional ESM extension on the same Cytoscape instance as ClassViz.
const LUMINA_URL = 'https://cdn.jsdelivr.net/npm/@intact-ebi/cytoscape-lumina@1.2.0/+esm';
const LAYOUT_NAMES = ['lumina', 'substructure-layout'];

export async function enableLumina(cytoscape, option, load = () => import(LUMINA_URL)) {
	if (!option) return false;
	option.disabled = true;
	const findLayout = () => LAYOUT_NAMES.find(name => typeof cytoscape('layout', name) === 'function');
	try {
		let name = findLayout();
		if (!name) {
			const module = await load();
			// Some extensions register themselves on import; otherwise use the registrar.
			name = findLayout();
			if (!name) {
				const register = module.default;
				if (typeof register !== 'function') {
					throw new Error('Lumina does not export a layout registrar');
				}
				register(cytoscape);
				name = findLayout();
			}
		}
		if (!name) throw new Error('Lumina layout was not registered');
		option.value = name;
		option.textContent = 'lumina (experimental)';
		option.disabled = false;
		return true;
	} catch (error) {
		option.textContent = 'lumina (unavailable)';
		console.warn('Could not load the optional Lumina layout:', error);
		return false;
	}
}
