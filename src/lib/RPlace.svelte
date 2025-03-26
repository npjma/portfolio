<script lang="ts">
  import { onMount } from "svelte";
  import {
    THUMBNAIL_WIDTH,
    THUMBNAIL_HEIGHT,
    onPixelUpdate,
    isConnected,
    placePixel,
    cooldownTimer,
    type Pixel
  } from './rplace.svelte.ts';
  import { username } from "./chat.js";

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

  let colorSelection = 0;

  // Zoom state
  let scale = 1;
  let initialScale = 1;
  let initialDistance = 0;

  // Panning state
  let isPanning = false;
  let startX = 0;
  let startY = 0;
  let translateX = 0;
  let translateY = 0;

  // Render overlay function remains the same (called in an animation loop)
  function renderOverlay() {
    requestAnimationFrame(renderOverlay);
    if (!overlayCtx) return;
    overlayCtx.clearRect(0, 0, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT);
    if (!$isConnected) {
      // Optionally show disconnected state text here if desired
      return;
    }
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
  });

  function drawPixel(pixel: Pixel) {
    const color = COLORS[pixel.color];
    ctx.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
    ctx.fillRect(pixel.x, pixel.y, 1, 1);
  }

  function handleMouseMove(event: MouseEvent) {
    if (!overlayCtx) return;
    const rect = overlayCanvas.getBoundingClientRect();
    // When scaled via CSS, rect.width/height already reflect the zoom.
    const x = Math.floor((event.clientX - rect.left) / (rect.width / THUMBNAIL_WIDTH));
    const y = Math.floor((event.clientY - rect.top) / (rect.height / THUMBNAIL_HEIGHT));

    overlayCtx.clearRect(0, 0, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT);
    overlayCtx.fillStyle = 'rgba(100, 100, 100, 0.5)';
    overlayCtx.fillRect(0, y, THUMBNAIL_WIDTH, 1);
    overlayCtx.fillRect(x, 0, 1, THUMBNAIL_HEIGHT);
  }

  const RESTRICTED_REGION = {
    minX: 0,
    maxX: 60,
    minY: 48,
    maxY: 54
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

  // --- Zoom Handlers ---
  function handleTouchStart(event: TouchEvent) {
    if (event.touches.length === 2) {
      // Prevent default to avoid page scroll/zoom by browser
      event.preventDefault();
      initialDistance = getDistance(event.touches[0], event.touches[1]);
      initialScale = scale;
    }
  }

  function handleTouchMove(event: TouchEvent) {
    if (event.touches.length === 2) {
      event.preventDefault();
      const currentDistance = getDistance(event.touches[0], event.touches[1]);
      if (initialDistance > 0) {
        scale = initialScale * (currentDistance / initialDistance);
        // Clamp scale to reasonable limits
        scale = Math.min(Math.max(scale, 0.5), 5);
      }
    }
  }

  function handleTouchEnd(event: TouchEvent) {
    if (event.touches.length < 2) {
      initialDistance = 0;
    }
  }

  function getDistance(touch1: Touch, touch2: Touch) {
    const dx = touch2.clientX - touch1.clientX;
    const dy = touch2.clientY - touch1.clientY;
    return Math.hypot(dx, dy);
  }

  // Optional: Mouse wheel zoom for desktop
  function handleWheel(event: WheelEvent) {
    event.preventDefault();
    const delta = -event.deltaY * 0.001;
    scale += delta;
    scale = Math.min(Math.max(scale, 0.5), 5);
  }

  // --- Panning Handlers ---
  function handleMouseDown(event: MouseEvent) {
    isPanning = true;
    startX = event.clientX - translateX;
    startY = event.clientY - translateY;
  }

  function handleMouseUp() {
    isPanning = false;
  }

  function handleMouseMovePan(event: MouseEvent) {
    if (!isPanning) return;
    translateX = event.clientX - startX;
    translateY = event.clientY - startY;
    containerDiv.style.transform = `scale(${scale}) translate(${translateX}px, ${translateY}px)`;
  }

  function handleTouchStartPan(event: TouchEvent) {
    if (event.touches.length === 1) {
      isPanning = true;
      startX = event.touches[0].clientX - translateX;
      startY = event.touches[0].clientY - translateY;
    }
  }

  function handleTouchMovePan(event: TouchEvent) {
    if (!isPanning || event.touches.length !== 1) return;
    translateX = event.touches[0].clientX - startX;
    translateY = event.touches[0].clientY - startY;
    containerDiv.style.transform = `scale(${scale}) translate(${translateX}px, ${translateY}px)`;
  }

  function handleTouchEndPan() {
    isPanning = false;
  }

</script>

<style>
  .zoom-container {
    /* Center the container and apply transform origin at top left */
    display: inline-block;
    transform-origin: top left;
  }
</style>

<div class="w-full flex flex-col items-center justify-center gap-2 border-2 border-gray-600 h-screen overflow-hidden">
  <div class="flex w-full gap-2">
    {#each COLORS as color, index}
      <button
        onclick={() => colorSelection = index}
        role="radio"
        aria-checked={colorSelection === index}
        class="flex-grow w-full aspect-square aria-checked:border-white border-2 border-gray-600"
        style="background-color: #{color.toString(16).padStart(6, '0')};"
        aria-label="Select color {index} {color.toString(16).padStart(6, '0')}"
        title="Select color"
        disabled={colorSelection === index}>
      </button>
    {/each}
  </div>

  <!-- Wrap canvases in a container that handles zoom events -->
  <div
    bind:this={containerDiv}
    class="relative zoom-container touch-none"
    ontouchstart={handleTouchStartPan}
    ontouchmove={handleTouchMovePan}
    ontouchend={handleTouchEndPan}
    onmousedown={handleMouseDown}
    onmousemove={handleMouseMovePan}
    onmouseup={handleMouseUp}
    onwheel={handleWheel}
    style="transform: scale({scale}) translate({translateX}px, {translateY}px);">
    <canvas
      bind:this={canvas}
      class="w-full"
      width={THUMBNAIL_WIDTH}
      height={THUMBNAIL_HEIGHT}
      style="image-rendering: pixelated;">
    </canvas>
    <canvas
      onmousemove={handleMouseMove}
      onclick={handleClick}
      bind:this={overlayCanvas}
      class="absolute top-0 left-0 w-full"
      width={THUMBNAIL_WIDTH}
      height={THUMBNAIL_HEIGHT}
      style="image-rendering: pixelated;">
    </canvas>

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