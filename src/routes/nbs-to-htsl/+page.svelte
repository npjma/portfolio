<script lang="ts">
import Icon from '@iconify/svelte'
import { loadNBSFile, convertNBStoHTSL, type NBSSong, type HTSLOutput, removeSameTickNotes, functionPrefix, addDebugInfo, useRandomActionOptimization, stuffActionsInsideConditional, markConditionalsSequentially, playConditon, customInstruments } from "../../lib/nbs_to_htsl"

let filename = $state('No file selected');
let nbsFile: string | ArrayBuffer | null = $state(null);
let song = $state<NBSSong | null>(null);
let htsl = $state<HTSLOutput | null>(null);
let lineCount = $state(0);
let functionCount = $state(0);
let songSelection = $state('none');

function handleFile(file: File) {
	filename = file.name;

  const reader = new FileReader();
	reader.onload = () => {
		nbsFile = reader.result;
    song = loadNBSFile(nbsFile);
  };
  reader.readAsArrayBuffer(file);
}

function onchange(event: Event) {
  const file = (event.target as HTMLInputElement)?.files?.[0];
	if (file) {
    songSelection = 'none';
    handleFile(file)
  };
}

function ondrop(event: DragEvent) {
	event.preventDefault();
	const file = event.dataTransfer?.files?.[0];
  if (file?.name.endsWith('.nbs')) {
    songSelection = 'none';
    handleFile(file)
  };
}

function downloadHTSL() {
  if (!htsl) return;
  const blob = new Blob([htsl], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename.slice(0, -4)}.htsl`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function convert() {
  ({ htsl, functionCount } = convertNBStoHTSL(song));
  lineCount = htsl.split('\n').length;
}

const songFiles = import.meta.glob('/src/songs/*.nbs', { eager: true });
const songs: { name: string; file: string }[] = [];
for (const path in songFiles) {
  const parts = path.split('/');
  const name = parts[parts.length - 1].slice(0, -4);
  const file = songFiles[path].default;
  songs.push({ name, file });
}

function selectSong(e: Event) {
  const select = e.target as HTMLSelectElement;
  const file = songs.find(s => s.name === select.value)?.file;
  if (file) {
    fetch(file)
      .then(res => res.blob())
      .then(blob => {
        const f = new File([blob], `${select.value}.nbs`, { type: 'application/octet-stream' });
        handleFile(f);
      });
  }
}
</script>

<svelte:head>
    <title>.nbs to .htsl converter</title>
</svelte:head>

<header class="mt-5 container mx-auto">
  <h1>.nbs to .htsl converter</h1>
  <p class="mb-2">Convert songs from Note Block Studio (.nbs) to Housing Text Scripting Language (.htsl), so you can play them in Housing</p>
  <div role="alert" class="mb-2 alert alert-warning alert-soft">
    <Icon icon="mdi:alert-circle-outline" class="h-5 w-5" />
    <span>Action behavior has <a href="https://hypixel.net/threads/housing-update-npc-types-action-improvements-and-more.5963010" target="_blank" rel="noopener noreferrer">recently changed</a>, any existing songs (generated before 9/29/25) won't work anymore.</span>
  </div>
  <div role="alert" class="alert alert-success alert-soft">
    <Icon icon="mdi:check-circle-outline" class="h-5 w-5" />
    <span>I have updated the site to the new behavior and new songs will import slightly faster (and use 40% fewer functions!)</span>
  </div>
</header>

<div class="mt-5 container mx-auto flex gap-2 md:flex-row flex-col">
  {@render Settings()}
  <div class="flex flex-col gap-4 flex-1">
    {@render SongInfo()}
    {@render HTSLOutput()}
  </div>
</div>

{#snippet Settings()}
<section class="bg-base-100 p-4 rounded-box shadow-md flex flex-col gap-4 max-w-sm w-sm h-fit">
{@render UploadNBS()}

<div class="divider my-0">OR</div>

<select class="select select-bordered" onchange={(e) => selectSong(e)} bind:value={songSelection}>
  <option value="none" selected disabled>Select a demo song</option>
  {#each songs as song}
    <option value={song.name}>{song.name}</option>
  {/each}
</select>

<div class="alert alert-info alert-soft">
  <Icon icon="mdi:alert-circle-outline" class="h-5 w-5" />
  <span>Find songs <a href="https://noteblock.world/" target="_blank" rel="noopener noreferrer">here</a></span>
</div>

<div class="divider my-0"></div>

<label class="input">
  <span class="label">Function Prefix</span>
  <input type="text" placeholder="Function Prefix" bind:value={$functionPrefix} />
</label>

<label class="input">
  <span class="label">
    Play Condition
    <div class="tooltip" data-tip="Useful for stopping songs, leave blank for faster imports.">
      <Icon icon="mdi:help-circle-outline" class="h-5 w-5 ml-2" />
    </div>
  </span>
  <input type="text" placeholder="e.x. var music == 1" bind:value={$playConditon} />
</label>

{#if $customInstruments.length > 0}
<fieldset class="fieldset">
  <legend class="fieldset-legend">Custom Instruments</legend>
  <ul class="flex flex-col gap-2 max-h-48 overflow-y-auto">
    {#each $customInstruments as instrument, index}
    <li class="flex items-center gap-2">
      <span>{instrument.id}</span>
      <label class="input">
        <span class="label">{instrument.name}</span>
        <input type="text" placeholder="block.note_block.harp" bind:value={instrument.sound} />
      </label>
    </li>
    {/each}
  </ul>
</fieldset>
{/if}


<label class="label">
  <input type="checkbox" class="checkbox" bind:checked={$removeSameTickNotes} />
  Remove redundant notes
  <div class="tooltip" data-tip="Removes duplicate notes (instrument and key, but not volume) on the same tick. Can help reduce action size for certain songs, especially those generated from MIDI files.">
    <Icon icon="mdi:help-circle-outline" class="h-5 w-5 ml-2" />
  </div>
</label>

<label class="label">
  <input type="checkbox" class="checkbox" bind:checked={$useRandomActionOptimization} />
  Use Random Action Optimization
  <div class="tooltip" data-tip="May slightly decrease function usage by using random actions, but requires longer import times and may slighly impact action performance.">
    <Icon icon="mdi:help-circle-outline" class="h-5 w-5 ml-2" />
  </div>
</label>

<label class="label">
  <input type="checkbox" class="checkbox" bind:checked={$markConditionalsSequentially} />
  Mark conditionals sequentially
  <div class="tooltip" data-tip="Each * symbol in the condition you specify will be replaced by a number representing the conditional, might be helpful with some pausing mechanics.">
    <Icon icon="mdi:help-circle-outline" class="h-5 w-5 ml-2" />
  </div>
</label>

<label class="label">
  <input type="checkbox" class="checkbox" bind:checked={$stuffActionsInsideConditional} />
  Stuff actions inside conditionals
  <div class="tooltip" data-tip="Stuffs actions inside conditionals, might be helpful with some pausing mechanics.">
    <Icon icon="mdi:help-circle-outline" class="h-5 w-5 ml-2" />
  </div>
</label>

<label class="label">
  <input type="checkbox" class="checkbox" bind:checked={$addDebugInfo} />
  Add debug info
  <div class="tooltip" data-tip="Adds comments to the HTSL output to help with debugging.">
    <Icon icon="mdi:help-circle-outline" class="h-5 w-5 ml-2" />
  </div>
</label>

<button class="btn btn-primary mt-4" disabled={!song} onclick={convert}>Convert</button>
</section>
{/snippet}

{#snippet SongInfo()}
<section class="bg-base-100 p-4 rounded-box shadow-md flex flex-col gap-4">
  <table class="table table-fixed overflow-x-auto w-full max-w-full text-left text-sm">
    <thead>
      <tr>
        <th>Name</th>
        <th>Author</th>
        <th>Original Author</th>
        <th>Tempo (Ticks/sec)</th>
        <th>NBS Version</th>
        <th>Length (sec)</th>
      </tr>
    </thead>
    {#if song}
    <tbody>
      <tr>
        <td>{song.header.songName}</td>
        <td>{song.header.songAuthor}</td>
        <td>{song.header.originalAuthor}</td>
        <td>{song.header.tempo / 100}</td>
        <td>{song.header.version}</td>
        <td>{song.header.songLength / 20}</td>
      </tr>
    </tbody>
    {/if}
  </table>

  {#if song}
  <div>
    <h2 class="text-lg font-semibold mb-2">Description</h2>
    <p class="whitespace-pre-wrap">{song.header.description}</p>
  </div>
  {/if}
</section>
{/snippet}

{#snippet HTSLOutput()}
<section class="bg-base-100 p-4 rounded-box shadow-md flex flex-col gap-4 flex-1">
  <div class="flex justify-between items-center">
    <div class="flex justify-center items-baseline gap-2">
      <h2>HTSL Output</h2>
      <div class="text-sm opacity-60">{lineCount} lines &bull; {functionCount} function{functionCount === 1 ? '' : 's'}</div>
    </div>
    <div>
      <button class="btn btn-sm" disabled={!htsl} onclick={() => {
        if (!htsl) return;
        navigator.clipboard.writeText(htsl);
      }}>
        <Icon icon="mdi:content-copy" class="h-5 w-5" />
        Copy to clipboard
      </button>
      <!-- download -->
      <button class="btn btn-sm" disabled={!htsl} onclick={downloadHTSL}>
        <Icon icon="mdi:download" class="h-5 w-5" />
        Download .htsl
      </button>
    </div>
  </div>
  <div class="w-full max-h-[48rem] overflow-y-auto font-mono"><pre>{htsl}</pre></div>
</section>
{/snippet}

{#snippet UploadNBS()}
<div tabindex="0" role="button" class='max-w-sm transition-all duration-200 text-center rounded-box border-2 border-dashed' {ondrop} ondragover={(e) => e.preventDefault()}>
	<label class="cursor-pointer block space-y-2 p-6" aria-label="Upload image">
		<input type="file" class="hidden" accept=".nbs" {onchange}/>
		<Icon icon="mdi:upload" class="mx-auto h-10 w-10 text-gray-500" />
		<h5 class="text-lg font-semibold text-gray-700">Click or drag to upload</h5>
		<p class="text-sm text-gray-500">Upload NBS</p>
		<span class="block text-sm text-gray-400 italic">{filename}</span>
	</label>
</div>
{/snippet}