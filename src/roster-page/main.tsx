// The roster page's entry. `?fake` uses the demo roster and history in an in-memory store, `?fake&call=usual` the usual-size call's.

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { createStore } from '@/store.js';
import { DEMO } from '@/panel/demo.js';
import { USUAL } from '@/panel/demo-usual.js';
import { RosterPage, type RosterStore } from './RosterPage';

const params = new URLSearchParams(location.search);
const { roster, history } = params.get('call') === 'usual' ? USUAL : DEMO;
const store: RosterStore = params.has('fake')
  ? createStore({ memory: true, seed: { roster, history } })
  : createStore();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RosterPage store={store} />
  </StrictMode>,
);
