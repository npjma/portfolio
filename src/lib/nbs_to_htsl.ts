import { info, error, success } from './toast.ts';
import { get, writable } from 'svelte/store';

export const removeSameTickNotes = writable(false);
export const addDebugInfo = writable(false);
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
  for (let i = 0; i < notes.length; i += MAX_NOTES_IN_FUNCTION) {
    const batch = notes.slice(i, i + MAX_NOTES_IN_FUNCTION);
    const name = `${get(functionPrefix)}-${functions.length}`;
    const next = `${get(functionPrefix)}-${functions.length + 1}`;
    const isLast = i + MAX_NOTES_IN_FUNCTION >= notes.length;

    const func = createFunction(song, batch, name, isLast ? undefined : next); 
    functions.push(func);
  }

  return { htsl: functions.join("\n\n"), functionCount: functions.length };
}

function createFunction(song: NBSSong, notes: NBSNote[], name: string, next?: string): string {
  const stretch = (20 / (song.header.tempo / 100));
  let ifs = 0;

  const chunk = (batch: NBSNote[], isLast: boolean) => {
    let actions = "";
    let pauseTotal = 0;

    if (get(addDebugInfo)) {
      actions += `\n # DEBUG: Timestamp ${(batch[0].tick * stretch / 20).toFixed(2)}s | Function ${name} | If #${++ifs}`;
    }
    if (!isLast) {
      actions += get(playConditon).trim() ? `\n if (${get(playConditon)}) {` : "\n if () {";
    } 
    for (const [i, note] of batch.entries()) {
      const instrument = getInstrumentFromNBS(note.instrument);
      const velocity = note.velocity / 100;
      const pitch = keyToPitch(note.key + note.pitch / 100);

      actions += `\n  sound "${instrument}" ${velocity} ${pitch} invokers_location`;
      if (i < batch.length - 1) {
        const diff = batch[i + 1].tick - note.tick;
        const pause = Math.floor(diff * stretch);
        if (pause > 0) {
          actions += `\n  pause ${pause}`;
          pauseTotal += pause;
        }
      }
    }
    if (!isLast) {
      actions += get(playConditon).trim() ? "\n } else {\n  exit\n }" : "\n }";
      actions += `\n pause ${pauseTotal}\n`
    }
    return actions;
  }

  let body = `goto function "${name}"`;

  for (let i = 0; i < notes.length; i += MAX_SOUNDS_IN_IF) {
    const batch = notes.slice(i, i + MAX_SOUNDS_IN_IF);
    const isLast = i + MAX_SOUNDS_IN_IF >= notes.length;

    const actions = chunk(batch, isLast);
    body += actions;
  }

  if (next) body += `\nfunction ${next}`;

  return body;
}

const MAX_IFS = 15;
const MAX_SOUNDS_IN_IF = 25;
const MAX_NOTES_IN_FUNCTION = (MAX_IFS + 1) * MAX_SOUNDS_IN_IF;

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

function getInstrumentFromNBS(instrument) {
  switch (instrument) {
    case 0:
      return "block.note_block.harp";
    case 1:
      return "block.note_block.bass";
    case 2:
      return "block.note_block.basedrum";
    case 3:
      return "block.note_block.snare";
    case 4:
      return "Note Sticks";
    case 5:
      return "block.note_block.guitar";
    case 6:
      return "block.note_block.flute";
    case 7:
      return "block.note_block.bell";
    case 8:
      return "block.note_block.chime";
    case 9:
      return "block.note_block.xylophone";
    case 10:
      return "block.note_block.iron_xylophone";
    case 11:
      return "block.note_block.cow_bell";
    case 12:
      return "block.note_block.didgeridoo";
    case 13:
      return "block.note_block.bit";
    case 14:
      return "block.note_block.banjo";
    case 15:
      return "block.note_block.pling";
    case 16:
      return "entity.firework_rocket.large_blast";
    case 17:
      return "block.sand.break";
    case 18:
      return "block.lava.extinguish";
    case 19:
      return "entity.firework_rocket.large_blast";
    case 20:
      return "entity.firework_rocket.large_blast";

    default:
      return `yubbaro${instrument}`;
  }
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