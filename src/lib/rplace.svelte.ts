import { get, writable } from "svelte/store";
import { echo, username } from "./chat";

const WS_URL = "wss://ytdraws.win";
const COOLDOWN = 2500;

export const cooldownTimer = writable<number>(COOLDOWN);
export const THUMBNAIL_WIDTH = 192;
export const THUMBNAIL_HEIGHT = 108;
export const thumbnailStatus = writable<string>();

export const lastPlaceTime = writable<number>(0);
export const isConnected = writable<boolean>(false);
export const autoContribute = writable<boolean>(false);

const thumbnail: Pixel[] = [];
export const onPixelUpdate = writable<(pixel: Pixel) => void>((_pixel) => {});

export type Pixel = {
  x: number;
  y: number;
  color: number;
  lastUpdated: number;
}

const AD_PIXELS = [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,3,0,3,0,3,3,3,0,3,3,3,0,3,3,3,0,0,0,0,3,0,0,3,0,3,3,3,0,3,3,3,3,3,0,3,3,3,0,3,3,0,0,3,3,3,0,3,3,3,0,3,3,3,0,0,3,0,3,0,3,3,0],
    [0,3,0,3,0,0,3,0,0,0,3,0,0,3,0,3,0,3,0,0,3,0,0,3,0,0,3,0,0,3,0,3,0,3,0,3,0,3,0,3,0,3,0,3,0,3,0,3,0,3,0,3,0,0,0,0,3,0,3,0,3,0,0],
    [0,3,3,3,0,0,3,0,0,0,3,0,0,3,3,3,0,0,0,0,3,0,0,3,0,0,3,0,0,3,0,3,0,3,0,3,3,3,0,3,0,3,0,3,0,3,0,3,0,3,0,3,3,0,0,0,3,0,3,0,3,3,0],
    [0,3,0,3,0,0,3,0,0,0,3,0,0,3,0,0,0,3,0,3,0,0,3,0,0,0,3,0,0,3,0,3,0,3,0,3,0,3,0,3,0,3,0,3,0,3,0,3,0,3,0,3,0,0,0,0,3,0,3,0,0,3,0],
    [0,3,0,3,0,0,3,0,0,0,3,0,0,3,0,0,0,0,0,3,0,0,3,0,0,3,3,3,0,3,0,3,0,3,0,3,0,3,0,3,3,0,0,3,3,3,0,3,3,3,0,3,0,0,3,0,3,3,3,0,3,3,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
]
const AD_X = 0;
const AD_Y = 101;
const AD_WIDTH = AD_PIXELS[0].length;
const AD_HEIGHT = AD_PIXELS.length;

function getOldestWrongAdPixel(): { oldestPixel: Pixel, correctColor: number } | null {
    let wrongPixel: Pixel | null = null;
    let correctColor = 0;
    
    for (const pixel of thumbnail) {
      if (pixel.x < AD_X || pixel.x >= AD_X + AD_WIDTH || pixel.y < AD_Y || pixel.y >= AD_Y + AD_HEIGHT) continue;
    
      const px = pixel.x - AD_X;
      const py = pixel.y - AD_Y;
      if (px < 0 || px >= AD_WIDTH || py < 0 || py >= AD_HEIGHT) continue;
      const CORRECT_COLOR = AD_PIXELS[py][px];
      if (pixel.color === CORRECT_COLOR) continue;
    
      if (!wrongPixel || pixel.lastUpdated < wrongPixel.lastUpdated) {
        [wrongPixel, correctColor] = [pixel, CORRECT_COLOR];
      }
    }
    
    return wrongPixel ? { oldestPixel: wrongPixel, correctColor } : null;
}

let ws: WebSocket | null = null;

function connect() {
    ws = new WebSocket(WS_URL);
    ws.binaryType = "arraybuffer";

    ws.onmessage = (data) => {
        const message = new Uint16Array(data.data);
        const isThumbnail = message.byteLength > 6;
        if (isThumbnail) {
            echo("Thumbnail received");
            decodeThumbnail(message);
        } else {
            const [x, y, color] = message;
            onPixelReceived(x, y, color);
        }
    };
    
    ws.onclose = () => {
        thumbnailStatus.set("Disconnected from thumbnail server.");
        ws = null;
        isConnected.set(false);
    }
    
    ws.onopen = () => {
        thumbnailStatus.set("Connected to thumbnail server.");
        isConnected.set(true);
    }
}

let doOnce = true;
function decodeThumbnail(message: Uint16Array) {
    thumbnail.length = 0;

    let index = 0;
    for (let x = 0; x < THUMBNAIL_WIDTH; x++) {
        for (let y = 0; y < THUMBNAIL_HEIGHT; y++) {
            const color = message[index++];
            onPixelReceived(x, y, color);
        }
    }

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

function onPixelReceived(x: number, y: number, color: number) {
    const index = thumbnail.findIndex(p => p.x === x && p.y === y);
    let pixel: Pixel;
    if (index === -1) {
        pixel = { x, y, color, lastUpdated: Date.now() };
        thumbnail.push(pixel);
    } else {
        pixel = thumbnail[index];
        if (color === pixel.color) return;
        pixel.color = color;
        pixel.lastUpdated = Date.now();
        thumbnail.push(thumbnail.splice(index, 1)[0]);
    }

    get(onPixelUpdate)(pixel);
}

export function getPixel(x: number, y: number): Pixel | null {
    return thumbnail.find(p => p.x === x && p.y === y) || null;
}

export function placePixel(x: number, y: number, color: number) {
    if (Date.now() - get(lastPlaceTime) < COOLDOWN) return;
    if (getPixel(x, y)?.color === color) return;
    if (ws) {
        const buf = new Uint16Array(3);
        buf[0] = x;
        buf[1] = y;
        buf[2] = color;
        ws.send(buf);
        cooldownTimer.set(COOLDOWN);
        lastPlaceTime.set(Date.now());
        if (navigator?.vibrate) {
            navigator.vibrate(30);
            setTimeout(() => navigator.vibrate(50), COOLDOWN);
        }
    }
}

setInterval(() => {
    const tryingToConnect = ws && ws.readyState === WebSocket.CONNECTING;
    if (!(get(isConnected) || tryingToConnect)) {
        thumbnailStatus.set("Connecting to thumbnail server...");
        connect();
    }
}, 1000 * 2);

connect();

setInterval(() => {
    if (get(cooldownTimer) > 0) cooldownTimer.update(n => n - 1000 / 20);
}, 1000 / 20);

setInterval(() => {
    if (!get(autoContribute)) return;
    if (!get(isConnected)) return;
    if (get(cooldownTimer) > 0) return;
    if (Date.now() - get(lastPlaceTime) < 1000 * 20) return;

    const oldestWrongAdPixel = getOldestWrongAdPixel();
    if (oldestWrongAdPixel) {
        const { oldestPixel, correctColor } = oldestWrongAdPixel;
        placePixel(oldestPixel.x, oldestPixel.y, correctColor);
        // echo("You contributed a pixel (/contribute)");
    }
}, 1000);