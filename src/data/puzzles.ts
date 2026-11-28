import type { PuzzleDef } from '../lib/crossword';

// Grid layouts generated with tools/generate-grid.py. Edit clues freely;
// changing answers requires regenerating the layout.

export const level1: PuzzleDef = {
  rows: 20,
  cols: 16,
  words: [
    { a: "AWS", q: "Many accounts, one bill to keep under control", r: 0, c: 2, d: 'across', n: 1 },
    { a: "REDUNDANCY", q: "Plan B, running at the same time as Plan A", r: 1, c: 4, d: 'across', n: 4 },
    { a: "REACT", q: "Components today, a whole platform by Friday", r: 2, c: 0, d: 'across', n: 6 },
    { a: "COMPLIANCE", q: "The paperwork that keeps drones in the air", r: 3, c: 5, d: 'across', n: 8 },
    { a: "TYPESCRIPT", q: "Catches tomorrow's bug before it's written", r: 5, c: 3, d: 'across', n: 9 },
    { a: "VMIX", q: "Where the director's cut happens, onsite and in the control room", r: 8, c: 12, d: 'across', n: 11 },
    { a: "HLS", q: "Chopping live video into little pieces, on purpose", r: 9, c: 1, d: 'across', n: 12 },
    { a: "VIDEOPLAYER", q: "I built an open-source one, called EvePlayer, to watch video online", r: 10, c: 5, d: 'across', n: 13 },
    { a: "FIREWALL", q: "Says no, thousands of times per second", r: 13, c: 5, d: 'across', n: 15 },
    { a: "CLOUDFRONT", q: "Brings the stream closer to every viewer", r: 15, c: 5, d: 'across', n: 17 },
    { a: "LEADERSHIP", q: "Knowing when to code and when to step back", r: 17, c: 0, d: 'across', n: 18 },
    { a: "DOCKER", q: "“It works on my machine.” Now it works on yours too", r: 18, c: 10, d: 'across', n: 19 },
    { a: "SRT", q: "Two paths, one stream: if one fails, nobody notices", r: 0, c: 4, d: 'down', n: 2 },
    { a: "DEVOPS", q: "Deploy on Friday? Only if the pipeline says yes", r: 1, c: 1, d: 'down', n: 3 },
    { a: "DRONES", q: "Flying is easy. Flying by the rules is the hard part", r: 1, c: 6, d: 'down', n: 5 },
    { a: "MEDIALIVE", q: "The cloud encoder that never sleeps during a congress", r: 2, c: 14, d: 'down', n: 7 },
    { a: "TRANSCODING", q: "Any format in, the right format out", r: 5, c: 3, d: 'down', n: 9 },
    { a: "CYBERSECURITY", q: "Thinking like the attacker, before the attacker does", r: 7, c: 8, d: 'down', n: 10 },
    { a: "POSTGRES", q: "When the data model gets serious", r: 12, c: 14, d: 'down', n: 14 },
    { a: "NODEJS", q: "JavaScript that escaped the browser", r: 14, c: 1, d: 'down', n: 16 },
  ],
  links: [
    { a: "VMIX", b: "MEDIALIVE", text: "Congress streams: vMix onsite and in the control room, MediaLive in the cloud." },
    { a: "MEDIALIVE", b: "VIDEOPLAYER", text: "From the cloud encoder to EvePlayer, my open-source player." },
    { a: "SRT", b: "REDUNDANCY", text: "Main and backup SRT feeds from every venue, so a dead line never reaches the viewer." },
    { a: "DRONES", b: "COMPLIANCE", text: "A venture of mine: keeping drone operations within the rules." },
    { a: "CYBERSECURITY", b: "FIREWALL", text: "Head of Development and Cybersecurity: the perimeter is part of the job." },
  ],
};

export const level2: PuzzleDef = {
  rows: 10,
  cols: 10,
  words: [
    { a: "PYTHON", q: "The language most AI is written in, and most of my scripts too", r: 1, c: 1, d: 'across', n: 2 },
    { a: "RAG", q: "Teaching a model to answer from your data, not the internet", r: 4, c: 7, d: 'across', n: 5 },
    { a: "AUTOMATION", q: "If a human does it twice, a machine does it the third time", r: 6, c: 0, d: 'across', n: 6 },
    { a: "MCP", q: "The protocol that lets AI use real tools", r: 8, c: 0, d: 'across', n: 8 },
    { a: "OPENSOURCE", q: "Built a tool to feed documents to LLMs, then gave it away", r: 0, c: 1, d: 'down', n: 1 },
    { a: "AGENTS", q: "Software that doesn't wait to be told every step", r: 3, c: 9, d: 'down', n: 3 },
    { a: "LLM", q: "Turned my documents into something a model can actually read", r: 4, c: 4, d: 'down', n: 4 },
    { a: "API", q: "How a model stops talking and starts doing", r: 6, c: 5, d: 'down', n: 7 },
  ],
  links: [
    { a: "PYTHON", b: "OPENSOURCE", text: "MarkItDown GUI: an open-source Mac app that turns documents into LLM-ready Markdown." },
  ],
};
