<script lang="ts">
import { onMount } from "svelte";
import { THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT, onPixelUpdate, isConnected, placePixel, cooldownTimer, type Pixel } from './rplace.svelte.ts';
import { echo, username } from "./chat.js";
import * as panzoomDefault from "@panzoom/panzoom";
const Panzoom = panzoomDefault.default;

const COLORS = [
    0xFFFFFF, // White
    0xE4E4E4, // Light Gray
    0x888888, // Gray
    0x222222, // Black
    0xFFA7D1, // Pink
    0xE50000, // Red
    0xE59500, // Orange
    0xA06A42, // Brown
    0xE5D900, // Yellow
    0x94E044, // Olive
    0x02BE01, // Green
    0x00D3DD, // Cyan
    0x0083C7, // Light Blue
    0x0000EA, // Blue
    0xCF6EE4, // Light Purple
    0x820080, // Magenta
];

let canvas: HTMLCanvasElement;
let ctx: CanvasRenderingContext2D | null = null;

let overlayCanvas: HTMLCanvasElement;
let overlayCtx: CanvasRenderingContext2D | null = null;

let containerDiv: HTMLDivElement;

let panzoomElem: HTMLElement | null = null;

let colorSelection = 0;
let mouseX = 0;
let mouseY = 0;

function renderOverlay() {
    requestAnimationFrame(renderOverlay);
    if (!overlayCtx) return;
    
    if (!$isConnected) {
      // Optionally show disconnected state text here if desired
      return;
    }

    overlayCtx.clearRect(0, 0, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT);
    overlayCtx.fillStyle = `#${COLORS[colorSelection].toString(16).padStart(6, '0')}33`;
    overlayCtx.fillRect(0, mouseY, THUMBNAIL_WIDTH, 1);
    overlayCtx.fillRect(mouseX, 0, 1, THUMBNAIL_HEIGHT);
}

  onMount(() => {
    ctx = canvas.getContext('2d');
    overlayCtx = overlayCanvas.getContext('2d');
    if (!ctx || !overlayCtx) return;

    renderOverlay();

    for (let x = 0; x < THUMBNAIL_WIDTH; x++) {
      for (let y = 0; y < THUMBNAIL_HEIGHT; y++) {
        drawPixel({ x, y, color: 0, lastUpdated: Date.now() });
      }
    }

    onPixelUpdate.set(drawPixel);

    const panzoom = Panzoom(panzoomElem, {
        maxScale: 10,
        minScale: 1.0,
        contain: 'outside'
    });
    panzoom.zoom(1.2)

    panzoomElem.parentElement.addEventListener('wheel', panzoom.zoomWithWheel)
});

  function drawPixel(pixel: Pixel) {
    const color = COLORS[pixel.color];
    ctx.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
    ctx.fillRect(pixel.x, pixel.y, 1, 1);
  }

  function handleMouseMove(event: MouseEvent) {
    if (!overlayCtx) return;
    const rect = overlayCanvas.getBoundingClientRect();
    mouseX = Math.floor((event.clientX - rect.left) / (rect.width / THUMBNAIL_WIDTH));
    mouseY = Math.floor((event.clientY - rect.top) / (rect.height / THUMBNAIL_HEIGHT));
}

  const RESTRICTED_REGION = {
    minX: 0,
    maxX: 93,
    minY: 97,
    maxY: 108
  };

  function handleClick(event: MouseEvent) {
    const rect = overlayCanvas.getBoundingClientRect();
    const x = Math.floor((event.clientX - rect.left) / (rect.width / THUMBNAIL_WIDTH));
    const y = Math.floor((event.clientY - rect.top) / (rect.height / THUMBNAIL_HEIGHT));

    const isInRestrictedRegion =
      x >= RESTRICTED_REGION.minX &&
      x <= RESTRICTED_REGION.maxX &&
      y >= RESTRICTED_REGION.minY &&
      y <= RESTRICTED_REGION.maxY;
    if (isInRestrictedRegion && $username !== "ImaDoofus") {
      alert("You cannot place pixels in this region.");
      return;
    }
    placePixel(x, y, colorSelection);
  }

</script>

<div class="w-full flex flex-col gap-2 h-full">
    <div class="grid grid-rows-2 grid-cols-8 w-full gap-1 md:gap-2 md:flex">
        {#each COLORS as color, index}
            <button onclick={() => colorSelection = index} role="radio" aria-checked={colorSelection === index} class="md:flex-grow w-full aspect-square aria-checked:border-white border-2 border-gray-600"
                 style="background-color: #{color.toString(16).padStart(6, '0')};" aria-label="Select color {index} {color.toString(16).padStart(6, '0')}" title="Select color" disabled={colorSelection === index}></button>
        {/each}
    </div>
    <div class="relative w-full h-full border-gray-600 border-2 flex-grow">
        <div bind:this={panzoomElem} class="p-8 xs:p-64 w-full h-full flex-grow">
            <div class="relative">
                <canvas bind:this={canvas} class="w-full h-full" width={THUMBNAIL_WIDTH} height={THUMBNAIL_HEIGHT} style="image-rendering: pixelated;"></canvas>
                <canvas onmousemove={handleMouseMove} onclick={handleClick} oncontextmenu={(e) => e.preventDefault()} bind:this={overlayCanvas} class="absolute top-0 left-0 z-10 w-full h-full cursor-crosshair" width={THUMBNAIL_WIDTH} height={THUMBNAIL_HEIGHT} style="image-rendering: pixelated;"></canvas>
            </div>
        </div>
        <div class="absolute top-2 left-2 font-bold text-white bg-black px-2 select-none z-10">
            <p class="text-xl">x: {mouseX} y: {mouseY}</p>
        </div>
        {#if $cooldownTimer > 0}
        <div class="absolute bottom-0 left-0 font-bold text-white bg-black px-2 select-none z-10">
            <p class="text-xl">Cooldown {Math.floor($cooldownTimer / 100) / 10}s</p>
        </div>
        {/if}
        {#if !$isConnected}
        <div class="absolute top-0 left-0 w-full h-full bg-black opacity-50 flex flex-col items-center justify-center text-white select-none">
            <p class="text-6xl font-bold">Disconnected</p>
            <p>See connection status.</p>
        </div>
        {/if}
  </div>
</div>