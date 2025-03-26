import { get, writable } from "svelte/store";
import { echo, username } from "./chat.svelte";

const WS_URL = "wss://ytdraws.onrender.com";
const COOLDOWN = 2500;

export const THUMBNAIL_WIDTH = 96;
export const THUMBNAIL_HEIGHT = 54;

const thumbnail: Pixel[] = [];
export const onPixelUpdate = writable<(pixel: Pixel) => void>((pixel) => {});

export type Pixel = {
  x: number;
  y: number;
  color: number;
  lastUpdated: number;
}

let ws: WebSocket | null = null;

function connect() {
    ws = new WebSocket(WS_URL);
    ws.binaryType = "arraybuffer";

    ws.onmessage = (data) => {
        const message = new Uint16Array(data.data);
        const isThumbnail = message.byteLength > 6;
        if (isThumbnail) decodeThumbnail(message);
        else onPixelReceived(message);
    };
    
    ws.onclose = () => {
        echo("Disconnected from the server.");
        ws = null;
    }
    
    ws.onopen = () => {
        echo("Connected to the server.");
    }
}

let doOnce = true;
function decodeThumbnail(message: Uint16Array) {
  thumbnail.length = 0;
  for (let x = 0; x < THUMBNAIL_WIDTH; x++) {
    for (let y = 0; y < THUMBNAIL_HEIGHT; y++) {
      const index = (y * THUMBNAIL_WIDTH + x);
      const color = message[index];
      onPixelReceived({ x, y, color, lastUpdated: Date.now() });
    }
  }
  echo("Thumbnail received");
  if (doOnce) {
    doOnce = false;
    shuffleThumbnail();
  }
}

function shuffleThumbnail() {
  for (let i = thumbnail.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [thumbnail[i], thumbnail[j]] = [thumbnail[j], thumbnail[i]];
  }
}

function onPixelReceived(pixel: Pixel) {
    const { x, y, color } = pixel;

    const index = thumbnail.findIndex(p => p.x === x && p.y === y);
    if (index === -1) {
        thumbnail.push({ x, y, color, lastUpdated: Date.now() });
    } else {
        if (color === thumbnail[index].color) return; // Ignore if the color is the same
        thumbnail[index].color = color;
        thumbnail[index].lastUpdated = Date.now();
        thumbnail.push(thumbnail.splice(index, 1)[0]);
    }

    get(onPixelUpdate)(pixel);
}

export function placePixel(x: number, y: number, color: number) {
  if (ws) {
    const buf = new Uint16Array(3);
    buf[0] = x;
    buf[1] = y;
    buf[2] = color;
    ws.send(buf);
    echo(`You placed a pixel at (${x}, ${y})`);
  }
}

export function isConnected() {
  return ws && ws.readyState === WebSocket.OPEN;
}

const RECONNECT_INTERVAL = 3000;
setInterval(() => {
    if (!isConnected()) {
    echo("Attempting to reconnect...");
    try {
        connect();
    } catch (error) {
        echo(error);
    }
  }
}, RECONNECT_INTERVAL);