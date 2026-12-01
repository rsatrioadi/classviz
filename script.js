/*
TODO
- animate dynamic aspects
- summaries to sidebar
- architecture recovery/clustering
- collapse the classes
- tweak klay parameters
*/
import { bootstrapApp } from './src/app/bootstrap.js';

import { enableLumina } from './src/app/luminaLayout.js';

bootstrapApp();
void enableLumina(window.cytoscape, document.getElementById('layout-lumina'));
