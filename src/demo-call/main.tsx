// The demo call page, only for pictures of the extension beside a call; it is not in the extension's build.
// It plays a 6 s loop that opens and closes on the filled rooms; `?at=answering` holds it partway through the answers.

import '../index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CallDemo } from './CallDemo';
import { LOOP, LOOP_MS, play } from './play.js';

const ANSWERING = 18;   // answers in, when the chat shows several ways of writing a stage

const answering = new URLSearchParams(location.search).get('at') === 'answering';
const root = createRoot(document.getElementById('root')!);
let call = await play(answering ? ANSWERING : undefined);

function draw() {
  root.render(<StrictMode><CallDemo {...call.view()} /></StrictMode>);
}

draw();
if (!answering && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  for (let start = performance.now(); ; start += LOOP_MS) {
    const until = (ms: number) => new Promise(resolve => setTimeout(resolve, start + ms - performance.now()));
    for (const step of LOOP) {
      await until(step.ms);
      call = await step.run(call);
      draw();
    }
    await until(LOOP_MS);
  }
}
