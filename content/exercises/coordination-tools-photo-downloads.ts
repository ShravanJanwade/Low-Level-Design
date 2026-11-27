import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('coordination-tools-photo-downloads');

export const coordinationToolsPhotoDownloadsExercise: Exercise = {
  id: 'coordination-tools-photo-downloads',
  kind: 'concurrency',
  title: 'Limit concurrent photo downloads with a Semaphore',
  minutes: 15,
  openFirst: 'dailygrind/downloads/PhotoDownloader.java',
  lessonId: 'coordination-tools',
  brief: `Daily Grind's menu boards show drink photos that \`PhotoDownloader\` fetches from the supplier's \`PhotoServer\`. The server refuses more than a few requests at once, but the downloader sends every request straight through, so in the morning rush the boards get errors. Press Run to see four downloads all reach a server that allows two, and a fifth get through as well.

Rebuild \`PhotoDownloader\` so that at most \`maxAtOnce\` downloads reach the server at the same time:

- \`download(name)\` waits for a free slot, then fetches the photo;
- \`tryDownload(name, timeout, unit)\` waits at most that long for a slot and returns an empty \`Optional\` if none came free;
- a slot always comes back when a download ends, even when the server throws;
- \`freeSlots()\` says how many more downloads could start right now;
- the constructor rejects a limit below 1 with \`IllegalArgumentException\`.

Count the slots with a \`java.util.concurrent.Semaphore\`, keep every field private and final, and leave \`PhotoServer\` as it is. The tests tagged \`concurrency\` run 50 times.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.downloads.Main',
  repeatRuns: bundle.meta.repeat?.runs,
  hints: [
    'Replace the `maxAtOnce` field with `private final Semaphore slots`, created as `new Semaphore(maxAtOnce, true)` after checking that the limit is at least 1. One permit is one slot at the server.',
    'In `download`, call `slots.acquire()` first, then fetch inside `try` and call `slots.release()` in `finally`, so a download that throws still gives its slot back.',
    '`tryDownload` uses `slots.tryAcquire(timeout, unit)`: if it returns false, return `Optional.empty()` without calling the server; otherwise fetch and release exactly as `download` does. `freeSlots()` is `slots.availablePermits()`.',
  ],
  solutionNotes: `The semaphore starts with one permit per slot the server allows. \`download\` takes a permit before calling the server, so when every slot is busy the next download simply waits inside \`acquire()\` until a permit comes back; at most \`maxAtOnce\` requests ever reach the server. \`tryDownload\` asks with \`tryAcquire(timeout, unit)\` and returns an empty \`Optional\` when no slot freed up in time, without touching the server.

Every permit is released in a \`finally\` block, so a download that fails still frees its slot; without that, each server error would shrink the limit by one until every download waited forever. The semaphore is fair, so waiting downloads are served in the order they asked, and \`freeSlots()\` simply reports the permits left.`,
  testLessons: {
    'dailygrind.downloads.PhotoDownloaderTest': 'coordination-tools',
    'dailygrind.downloads.PhotoDownloaderHiddenTest': 'coordination-tools',
    'dailygrind.downloads.DownloaderDesignTest': 'coordination-tools',
  },
  diagram: {
    classes: [
      {
        id: 'downloader',
        name: 'PhotoDownloader',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'server', type: 'PhotoServer', isFinal: true },
          { visibility: '-', name: 'slots', type: 'Semaphore', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'download', params: 'name: String', returns: 'byte[]' },
          { visibility: '+', name: 'tryDownload', params: 'name: String, timeout: long, unit: TimeUnit', returns: 'Optional<byte[]>' },
          { visibility: '+', name: 'freeSlots', params: '', returns: 'int' },
        ],
      },
      {
        id: 'server',
        name: 'PhotoServer',
        kind: 'interface',
        x: 2,
        y: 27,
        fields: [],
        methods: [{ visibility: '+', name: 'fetch', params: 'name: String', returns: 'byte[]', isAbstract: true }],
      },
    ],
    relations: [{ id: 'r-server', from: 'downloader', to: 'server', kind: 'association', navigable: true, label: 'server', toMultiplicity: '1' }],
  },
};

export default coordinationToolsPhotoDownloadsExercise;
