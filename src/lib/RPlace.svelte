<script lang="ts">
import { onMount } from "svelte";
import { THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT, onPixelUpdate, isConnected, placePixel, cooldownTimer, type Pixel } from './rplace.svelte.ts';
import { username } from "./chat.js";

const COLORS = [
  0xFFFFFF, 0xE4E4E4, 0x888888, 0x222222, 0xFFA7D1, 0xE50000,
  0xE59500, 0xA06A42, 0xE5D900, 0x94E044, 0x02BE01, 0x00D3DD,
  0x0083C7, 0x0000EA, 0xCF6EE4, 0x820080,
];

let canvas: HTMLCanvasElement;
let ctx: CanvasRenderingContext2D | null = null;
let overlayCanvas: HTMLCanvasElement;
let overlayCtx: CanvasRenderingContext2D | null = null;

let colorSelection = $state(0);

// Zoom & Pan variables
let zoom = 1.0;
const minZoom = 0.5;
const maxZoom = 5.0;
let offsetX = 0;
let offsetY = 0;
let isDragging = false;
let lastX = 0;
let lastY = 0;
let lastDistance = 0;

// Handle zooming (Mouse wheel & Pinch)
function handleZoom(event) {
    event.preventDefault();
    
    let scaleFactor = 1.1;
    let newZoom = event.deltaY < 0 ? zoom * scaleFactor : zoom / scaleFactor;
    zoom = Math.max(minZoom, Math.min(maxZoom, newZoom));

    updateCanvasTransform();
}

// Handle pinch-to-zoom on mobile
function handleTouchMove(event) {
    if (event.touches.length === 2) {
        event.preventDefault();
        const [touch1, touch2] = event.touches;
        const currentDistance = Math.hypot(
            touch2.clientX - touch1.clientX,
            touch2.clientY - touch1.clientY
        );

        if (lastDistance) {
            let scaleFactor = 1.05;
            if (currentDistance > lastDistance) zoom *= scaleFactor;
            else zoom /= scaleFactor;
            zoom = Math.max(minZoom, Math.min(maxZoom, zoom));
        }
        lastDistance = currentDistance;
        updateCanvasTransform();
    }
}

// Handle drag (Mouse & Touch)
function handleMouseDown(event) {
    isDragging = true;
    lastX = event.clientX;
    lastY = event.clientY;
}
function handleMouseMove(event) {
    if (!isDragging) return;
    offsetX += event.clientX - lastX;
    offsetY += event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;
    updateCanvasTransform();
}
function handleMouseUp() {
    isDragging = false;
}

// Touch equivalent of dragging
function handleTouchStart(event) {
    if (event.touches.length === 1) {
        isDragging = true;
        lastX = event.touches[0].clientX;
        lastY = event.touches[0].clientY;
    }
}
function handleTouchEnd() {
    isDragging = false;
    lastDistance = 0; // Reset pinch zoom
}
function handleTouchMoveDrag(event) {
    if (!isDragging || event.touches.length !== 1) return;
    offsetX += event.touches[0].clientX - lastX;
    offsetY += event.touches[0].clientY - lastY;
    lastX = event.touches[0].clientX;
    lastY = event.touches[0].clientY;
    updateCanvasTransform();
}

// Update canvas transformations
function updateCanvasTransform() {
    if (!canvas) return;
    canvas.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${zoom})`;
    overlayCanvas.style.transform = canvas.style.transform;
}

onMount(() => {
    ctx = canvas.getContext('2d');
    overlayCtx = overlayCanvas.getContext('2d');
    if (!ctx || !overlayCtx) return;

    canvas.addEventListener("wheel", handleZoom);
    canvas.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    canvas.addEventListener("touchstart", handleTouchStart);
    canvas.addEventListener("touchmove", handleTouchMoveDrag);
    document.addEventListener("touchend", handleTouchEnd);
    document.addEventListener("touchmove", handleTouchMove, { passive: false });

    updateCanvasTransform();
});
</script>

<div class="w-full flex flex-col items-center justify-center gap-2">
    <div class="flex w-full gap-2">
        {#each COLORS as color, index}
            <button onclick={() => colorSelection = index} role="radio" aria-checked={colorSelection === index} class="flex-grow w-full aspect-square aria-checked:border-white border-2 border-gray-600"
                 style="background-color: #{color.toString(16).padStart(6, '0')};" aria-label="Select color {index} {color.toString(16).padStart(6, '0')}" title="Select color" disabled={colorSelection === index}></button>
        {/each}
    </div>
    <div class="relative w-full border-gray-600 border-2 overflow-hidden">
        <canvas bind:this={canvas} class="w-full" width={THUMBNAIL_WIDTH} height={THUMBNAIL_HEIGHT} style="image-rendering: pixelated; transform-origin: center;"></canvas>
        <canvas bind:this={overlayCanvas} class="absolute top-0 left-0 w-full" width={THUMBNAIL_WIDTH} height={THUMBNAIL_HEIGHT} style="image-rendering: pixelated; transform-origin: center;"></canvas>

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