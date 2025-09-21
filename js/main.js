import { mountTabs } from './components/tabs.js';
import { mountBody } from './components/body.js';
import { mountSpirit } from './components/spirit.js';
import { mountMind } from './components/mind.js';

mountTabs(document.getElementById('tabs'), ['Тело','Дух','Разум']);
mountBody(document.getElementById('pane-body'));
mountSpirit(document.getElementById('pane-spirit'));
mountMind(document.getElementById('pane-mind'));
