// The four algorithms of the scheduling simulator, translated from Python line by line.
export type Process = { name: string; arrival: number; burst: number; priority: number };
export type Slice = { name: string; start: number; end: number };

const fcfs = (list: Process[]) => {
  let time = 0;
  return list.map((p) => {
    time = Math.max(time, p.arrival);
    return { name: p.name, start: time, end: (time += p.burst) };
  });
};

/** Among those that have arrived, runs the one with the lowest rank to its end. */
function pick(list: Process[], rank: (p: Process) => number): Slice[] {
  const waiting = [...list].sort((a, b) => a.arrival - b.arrival || rank(a) - rank(b));
  const out: Slice[] = [];
  let time = 0;
  while (waiting.length) {
    const here = waiting.filter((p) => p.arrival <= time);
    if (!here.length) {
      time = waiting[0].arrival;
      continue;
    }
    const p = here.reduce((a, b) => (rank(b) < rank(a) ? b : a));
    waiting.splice(waiting.indexOf(p), 1);
    out.push({ name: p.name, start: time, end: (time += p.burst) });
  }
  return out;
}

function roundRobin(list: Process[], quantum: number): Slice[] {
  const left = list.map((p) => p.burst);
  const out: Slice[] = [];
  let time = 0;
  while (left.some((l) => l > 0)) {
    list.forEach((p, i) => {
      if (left[i] <= 0) return;
      time = Math.max(time, p.arrival);
      const run = Math.min(quantum, left[i]);
      out.push({ name: p.name, start: time, end: (time += run) });
      left[i] -= run;
    });
  }
  return out;
}

export const algorithms = {
  fcfs,
  sjf: (l: Process[]) => pick(l, (p) => p.burst),
  rr: roundRobin,
  priority: (l: Process[]) => pick(l, (p) => p.priority),
};

/** Time between arriving and finishing, minus the time spent running. */
export const averageWait = (list: Process[], slices: Slice[]) =>
  list.reduce((sum, p) => sum + Math.max(...slices.filter((s) => s.name === p.name).map((s) => s.end)) - p.arrival - p.burst, 0) / list.length;
