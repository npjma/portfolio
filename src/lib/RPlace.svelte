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

// Zoom variables
let zoom = 1.0;
let minZoom = 0.5;
let maxZoom = 5.0;
let offsetX = 0;
let offsetY = 0;
let isDragging = false;
let lastX = 0;
let lastY = 0;
let lastDistance = 0;

function renderOverlay() {
    requestAnimationFrame(renderOverlay);
    if (!overlayCtx) return;
    overlayCtx.clearRect(0, 0, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT);
}

// Apply transformations
function applyTransform() {
    if (!ctx) return;
    ctx.setTransform(zoom, 0, 0, zoom, offsetX, offsetY);
    redrawCanvas();
}

// Redraw pixels after zooming or panning
function redrawCanvas() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let x = 0; x < THUMBNAIL_WIDTH; x++) {
        for (let y = 0; y < THUMBNAIL_HEIGHT; y++) {
            drawPixel({ x, y, color: 0, lastUpdated: Date.now() });
        }
    }
}

onMount(() => {
    ctx = canvas.getContext('2d');
    overlayCtx = overlayCanvas.getContext('2d');
    if (!ctx || !overlayCtx) return;

    renderOverlay();
    redrawCanvas();
    
    onPixelUpdate.set(drawPixel);
});

// Draw a pixel
function drawPixel(pixel: Pixel) {
    if (!ctx) return;
    const color = COLORS[pixel.color];
    ctx.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
    ctx.fillRect(pixel.x, pixel.y, 1, 1);
}

// Handle zooming
function handleWheel(event: WheelEvent) {
    event.preventDefault();
    
    const scaleAmount = event.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.min(maxZoom, Math.max(minZoom, zoom * scaleAmount));
    
    const rect = canvas.getBoundingClientRect();
    const mouseX = (event.clientX - rect.left - offsetX) / zoom;
    const mouseY = (event.clientY - rect.top - offsetY) / zoom;

    offsetX -= mouseX * (newZoom - zoom);
    offsetY -= mouseY * (newZoom - zoom);
    zoom = newZoom;

    applyTransform();
}

// Handle panning (dragging)
function handleMouseDown(event: MouseEvent | TouchEvent) {
    isDragging = true;
    const point = getEventPoint(event);
    lastX = point.x;
    lastY = point.y;
}

function handleMouseMove(event: MouseEvent | TouchEvent) {
    if (!isDragging) return;
    event.preventDefault();
    
    const point = getEventPoint(event);
    offsetX += point.x - lastX;
    offsetY += point.y - lastY;
    lastX = point.x;
    lastY = point.y;

    applyTransform();
}

function handleMouseUp() {
    isDragging = false;
}

// Convert touch/mouse event to a point
function getEventPoint(event: MouseEvent | TouchEvent) {
    if (event instanceof TouchEvent) {
        return { x: event.touches[0].clientX, y: event.touches[0].clientY };
    } else {
        return { x: event.clientX, y: event.clientY };
    }
}

// Handle pinch-to-zoom on mobile
function handleTouchMove(event: TouchEvent) {
    if (event.touches.length === 2) {
        event.preventDefault();
        
        const touch1 = event.touches[0];
        const touch2 = event.touches[1];
        const currentDistance = Math.hypot(
            touch2.clientX - touch1.clientX,
            touch2.clientY - touch1.clientY
        );

        if (lastDistance !== 0) {
            const scaleAmount = currentDistance > lastDistance ? 1.05 : 0.95;
            zoom = Math.min(maxZoom, Math.max(minZoom, zoom * scaleAmount));
            applyTransform();
        }
        
        lastDistance = currentDistance;
    }
}

function handleTouchEnd() {
    lastDistance = 0;
}

// Handle placing a pixel
function handleClick(event: MouseEvent) {
    const rect = overlayCanvas.getBoundingClientRect();
    const x = Math.floor((event.clientX - rect.left - offsetX) / zoom);
    const y = Math.floor((event.clientY - rect.top - offsetY) / zoom);

    if (x >= 0 && x < THUMBNAIL_WIDTH && y >= 0 && y < THUMBNAIL_HEIGHT) {
        placePixel(x, y, colorSelection);
    }
}
</script>

<div class="w-full flex flex-col items-center justify-center gap-2">
    <div class="flex w-full gap-2">
        {#each COLORS as color, index}
            <button onclick={() => colorSelection = index} role="radio" aria-checked={colorSelection === index} class="flex-grow w-full aspect-square aria-checked:border-white border-2 border-gray-600"
                 style="background-color: #{color.toString(16).padStart(6, '0')};" aria-label="Select color {index} {color.toString(16).padStart(6, '0')}" title="Select color" disabled={colorSelection === index}></button>
        {/each}
    </div>
    <div class="relative w-full border-gray-600 border-2">
        <canvas bind:this={canvas} class="w-full" width={THUMBNAIL_WIDTH} height={THUMBNAIL_HEIGHT} 
            style="image-rendering: pixelated; touch-action: none;" 
            onwheel={handleWheel}
            onmousedown={handleMouseDown} 
            onmousemove={handleMouseMove} 
            onmouseup={handleMouseUp}
            ontouchstart={handleMouseDown}
            ontouchmove={handleTouchMove}
            ontouchend={handleTouchEnd}
        ></canvas>

        <canvas bind:this={overlayCanvas} class="absolute top-0 left-0 w-full" width={THUMBNAIL_WIDTH} height={THUMBNAIL_HEIGHT} 
            style="image-rendering: pixelated; touch-action: none;" 
            onclick={handleClick}
        ></canvas>

        {#if $cooldownTimer > 0}
            <div class="absolute bottom-0 left-0 font-bold text-white bg-black px-2 select-none z-10">
                <p class="text-xl">Cooldown {Math.floor($cooldownTimer / 100) / 10}s</p>
            </div>
        {/if}
    </div>
</div>