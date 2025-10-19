import { info, error, success } from './toast.ts';
import { get, writable } from 'svelte/store';

export const removeSameTickNotes = writable(false);
export const addDebugInfo = writable(false);
export const useRandomActionOptimization = writable(false);
export const stuffActionsInsideConditional = writable(false);
export const markConditionalsSequentially = writable(false);
export const functionPrefix = writable("mysong");
export const playConditon = writable("");

export type HTSLOutput = string;
type NBSNote = {
  tick: number;
  instrument: number;
  key: number;
  velocity: number;
  panning: number;
  pitch: number;
}
export type NBSSong = {
  header: NBSHeader;
  notes: NBSNote[];
}

export type NBSHeader = {
  version: number;
  vanillaInstrumentCount: number;
  songLength: number;
  layerCount: number;
  songName: string;
  songAuthor: string;
  originalAuthor: string;
  description: string;
  tempo: number;
  autoSave: number;
  autoSaveDuration: number;
  timeSignature: number;
  minutesSpent: number;
  leftClicks: number;
  rightClicks: number;
  blocksAdded: number;
  blocksRemoved: number;
  midiSchemName: string;
  loop: number;
  maxLoopCount: number;
  loopStartTick: number;
}

type Layer = {
  name: string;
  locked: number;
  volume: number;
  stereo: number;
}

export function loadNBSFile(fileData): NBSSong | undefined {
  const view = new NBSView(fileData);
  const firstTwoBytes = view.readShort();
  if (firstTwoBytes > 0) {
    error("This NBS file is saved in the old format, open in Note Block Studio and resave.");
    return;
  }

  try {
    const header = readHeader(view);
    const notes = readNotes(view);
    const dummy = readLayers(view, header.layerCount);
    const instruments = readInstruments(view);
    customInstruments.set(instruments);
    if (instruments.length > 0) {
      info("Custom instruments detected.", { duration: 5000 });
    }
    const song: NBSSong = {
      header,
      notes
    };
    success("Successfully loaded .nbs file.");
    return song;
  } catch (e) {
    error("Error reading the .nbs file, check the console for more info.");
    console.error(e);
    return;
  }
}

export function convertNBStoHTSL(song: NBSSong): { htsl: HTSLOutput, functionCount: number } {
  globalIfs = 0;

  let notes = [...song.notes];
  notes.sort((a, b) => a.tick - b.tick);

  if (get(removeSameTickNotes)) {
    const seen = new Set();
    notes = notes.filter((note) => {
      const identifier = `${note.tick}-${note.instrument}-${note.key}-${note.pitch}`;
      if (seen.has(identifier)) {
        return false;
      }
      seen.add(identifier);
      return true;
    });
  }

  const functions: string[] = [];
  for (let i = 0; i < notes.length; i += getMaxNotesInFunction()) {
    const notesBatch = notes.slice(i, i + getMaxNotesInFunction());
    const name = `${get(functionPrefix)}-${functions.length}`;
    const next = `${get(functionPrefix)}-${functions.length + 1}`;
    const isLast = i + getMaxNotesInFunction() >= notes.length;

    const func = createFunction(song, notesBatch, name, isLast ? undefined : next); 
    functions.push(func);
  }

  return { htsl: functions.join("\n\n"), functionCount: functions.length };
}

type Batch = {
  notes: NBSNote[];
  kind: "normal" | "wrapped_in_if" | "wrapped_in_random";
}

function createFunction(song: NBSSong, notes: NBSNote[], name: string, next?: string): string {
  const stretch = (20 / (song.header.tempo / 100));
  let ifs = 0;

  const chunk = (batch: Batch) => {
    let actions = "";

    if (batch.kind === "wrapped_in_if") {
      ++ifs;
      const ifIndex = ++globalIfs;

      if (get(addDebugInfo)) actions += `\n // DEBUG: Timestamp ${(batch.notes[0].tick * stretch / 20).toFixed(2)}s | Function ${name} | If #${ifs}`;

      const rawCondition = get(playConditon).trim();
      const hasCondition = rawCondition.length > 0;

      const condition = (hasCondition && get(markConditionalsSequentially))
        ? rawCondition.replace(/\*/g, String(ifIndex))
        : rawCondition;

      actions += hasCondition ? `\n if (${condition}) {` : "\n if () {";
    }

    for (const [i, note] of batch.notes.entries()) {
      const instrument = getInstrumentFromNBS(note.instrument);
      const velocity = note.velocity / 100;
      const pitch = keyToPitch(note.key + note.pitch / 100);

      if (batch.kind === "wrapped_in_random") actions += `\n random {`;
      actions += `\n  sound "${instrument}" ${velocity} ${pitch} invokers_location`;
      if (batch.kind === "wrapped_in_random") actions += `\n }`;
      if (i < batch.notes.length - 1) {
        const diff = batch.notes[i + 1].tick - note.tick;
        const pause = Math.floor(diff * stretch);
        if (pause > 0) {
          if (batch.kind === "wrapped_in_random") actions += `\n random {`;
          actions += `\n  pause ${pause}`;
          if (batch.kind === "wrapped_in_random") actions += `\n }`;
        }
      }
    }

    if (batch.kind === "wrapped_in_if") {
      const rawCondition = get(playConditon).trim();
      const hasCondition = rawCondition.length > 0;
      if (hasCondition && !get(stuffActionsInsideConditional)) {
        actions += "\n } else {\n  exit\n }";
      } else {
        actions += "\n }";
      }
    }

    return actions;
  }

  let body = `goto function "${name}"`;

  const totalBatches = Math.ceil(notes.length / MAX_SOUNDS_IN_IF);

  for (let i = 0; i < totalBatches; i++) {
    const isFirst = i === 0;
    const useRandom = get(useRandomActionOptimization) && i === MAX_IFS + 1;
    const batch = notes.slice(i * MAX_SOUNDS_IN_IF, i * MAX_SOUNDS_IN_IF + (useRandom ? Math.floor(MAX_SOUNDS_IN_IF / 2) : MAX_SOUNDS_IN_IF));

    // wrapped_in_random is possible right now because limit for random actions is <= MAX_SOUNDS_IN_IF
    // its using worst case actions (sound, pause, sound, pause) which is floor(MAX_SOUNDS_IN_IF / 2) = 12
    // TODO: instead use as many actions as possible and add return for extras
    const hasPlayCondition = get(playConditon).trim().length > 0;
    const kind: Batch["kind"] = isFirst
      ? (get(stuffActionsInsideConditional) && hasPlayCondition ? "wrapped_in_if" : "normal")
      : (useRandom ? "wrapped_in_random" : "wrapped_in_if");
    
    const actions = chunk({ notes: batch, kind });
    body += actions;
  }

  if (next) body += `\nfunction ${next}`;

  return body;
}

const MAX_IFS = stuffActionsInsideConditional ? 24 : 25;
const MAX_SOUNDS_IN_IF = 25;

const getMaxNotesInFunction = () => (MAX_IFS + 1) * MAX_SOUNDS_IN_IF + (get(useRandomActionOptimization) ? Math.floor(MAX_SOUNDS_IN_IF / 2) : 0);

// const keyToPitch = (key: number) => Math.round(2 ** ((key - 12) / 12) * 1e9) / 1e9;
const keyToPitch = (key: number) => 2 ** ((key - 12) / 12);

function readNotes(view): NBSNote[] {
  const notes: NBSNote[] = [];
  let tick = -1;
  while (true) {
    const jumpsTillNextTick = view.readShort();
    if (jumpsTillNextTick === 0) break;
    tick += jumpsTillNextTick;
    let layer = -1;
    while (true) {
      const jumpsTillNextLayer = view.readShort();
      if (jumpsTillNextLayer === 0) break;
      layer += jumpsTillNextLayer;

      const instrument = view.readByte();
      let key = view.readByte();
      key -= 33; // Convert to 0-24 range
      if (key < 0 || key > 24) throw new Error("The .nbs file contains a key that is not in the range of 33 to 57, which is not supported in Housing."); 

      const velocity = view.readByte();
      const panning = view.readByte();
      const pitch = view.readShort();

      notes.push({
        tick,
        instrument,
        key,
        velocity,
        panning,
        pitch
      });
    }
  }
  return notes;
}

type Instrument = {
  id: number;
  sound: string;
}
type CustomInstrument = {
  id: number;
  sound: string;
  name: string;
  soundFile: string;
  soundKey: number;
  pressPianoKey: number;
}

const instrument = (id: number, sound: string) => ({ id, sound });

const BASE_INSTRUMENTS = [
  instrument(0, "block.note_block.harp"),
  instrument(1, "block.note_block.bass"),
  instrument(2, "block.note_block.basedrum"),
  instrument(3, "block.note_block.snare"),
  instrument(4, "block.note_block.hat"),
  instrument(5, "block.note_block.guitar"),
  instrument(6, "block.note_block.flute"),
  instrument(7, "block.note_block.bell"),
  instrument(8, "block.note_block.chime"),
  instrument(9, "block.note_block.xylophone"),
  instrument(10, "block.note_block.iron_xylophone"),
  instrument(11, "block.note_block.cow_bell"),
  instrument(12, "block.note_block.didgeridoo"),
  instrument(13, "block.note_block.bit"),
  instrument(14, "block.note_block.banjo"),
  instrument(15, "block.note_block.pling"),
];

export const customInstruments = writable<CustomInstrument[]>([]);
let globalIfs = 0;
function getInstrumentFromNBS(instrument) {
  if (instrument < 16) return BASE_INSTRUMENTS[instrument].sound;
  
  const custom = get(customInstruments).find(i => i.id === instrument);
  if (custom) return custom.sound;

  error(`Instrument ${instrument} was not found, using harp instead.`);
  return "block.note_block.harp";
}

class NBSView {
  dataView: DataView;
  offset: number;

  constructor(arrayBuffer) {
    this.dataView = new DataView(arrayBuffer);
    this.offset = 0;
  }

  readShort() {
    const value = this.dataView.getInt16(this.offset, true);
    this.offset += 2;
    return value;
  }

  readByte() {
    const value = this.dataView.getUint8(this.offset);
    this.offset += 1;
    return value;
  }

  readInt() {
    const value = this.dataView.getInt32(this.offset, true);
    this.offset += 4;
    return value;
  }

  readString() {
    const length = this.readInt();
    let result = "";
    for (let i = 0; i < length; i++) {
      result += String.fromCharCode(this.dataView.getUint8(this.offset + i));
    }
    this.offset += length;
    return result;
  }
}

function readHeader(view): NBSHeader {
  return {
    version: view.readByte(),
    vanillaInstrumentCount: view.readByte(),
    songLength: view.readShort(),
    layerCount: view.readShort(),
    songName: view.readString(),
    songAuthor: view.readString(),
    originalAuthor: view.readString(),
    description: view.readString(),
    tempo: view.readShort(),
    autoSave: view.readByte(),
    autoSaveDuration: view.readByte(),
    timeSignature: view.readByte(),
    minutesSpent: view.readInt(),
    leftClicks: view.readInt(),
    rightClicks: view.readInt(),
    blocksAdded: view.readInt(),
    blocksRemoved: view.readInt(),
    midiSchemName: view.readString(),
    loop: view.readByte(),
    maxLoopCount: view.readByte(),
    loopStartTick: view.readShort(),
  };
}

function readLayers(view, count: number): Layer[] {
  const layers: Layer[] = [];
  for (let i = 0; i < count; i++) {
    const name = view.readString();
    const locked = view.readByte();
    const volume = view.readByte();
    const stereo = view.readByte();
    layers.push({ name, locked, volume, stereo });
  }
  return layers;
}

function readInstruments(view): CustomInstrument[] {
  const instruments: CustomInstrument[] = [];
  const customInstrumentCount = view.readByte();
  for (let i = 0; i < customInstrumentCount; i++) {
    const name = view.readString();
    const soundFile = view.readString();
    const soundKey = view.readByte();
    const pressPianoKey = view.readByte();
    instruments.push({
      id: 16 + i,
      sound: name,
      name,
      soundFile,
      soundKey,
      pressPianoKey
    });
  }
  return instruments;
}