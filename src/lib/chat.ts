import { get, writable } from "svelte/store";

export const username = writable<string>("");
export const chatStatus = writable<string>();
export const chatHistory = writable<string[]>([]);

export function processChatMessage(chatMessage: string) {
    if (chatMessage.startsWith('/')) {
        processCommand(chatMessage);
    } else {
        sendChat(chatMessage);
    }
}

function processCommand(commandText: string) {
    const command = commandText.split(' ')[0].toLowerCase();
    const args = commandText.slice(command.length).trim();
    let response: string[] = [];

    if (command === '/help') {
        response = ["Available commands:", "/help - Show this help message", "/clear - Clear chat history", "/username [newName] - Change your username"];
    }
    else if (command === '/clear') {
        chatHistory.set([]);
        response = ["Chat history cleared."];
    }
    else if (command === '/username') {
        if (args) {
            const newUsername = args.split(' ')[0];
            response = ["Attempting to change username..."];
            changeName(newUsername);
        } else {
            response = ["Usage: /username [newName]"];
        }
    } else {
        response = [`Unknown command: ${command}. Type '/help' for a list of commands.`];
    }

    chatHistory.update(history => [...history, `> ${commandText}`, ...response]);
}

export function echo(message: string) {
    chatHistory.update(history => [...history, message]);
}

function isConnectedToChat() {
    return ws !== null && ws.readyState === WebSocket.OPEN;
}

function sendChat(message: string) {
    if (!ws || !isConnectedToChat()) return;
    ws.send(JSON.stringify({ type: "chat_message", message }));
}

function receiveChat(username: string, message: string) {
    chatHistory.update(history => [...history, `<${username}> ${message}`]);
}

function changeName(username: string) {
    if (!ws || !isConnectedToChat()) return;
    ws.send(JSON.stringify({ type: "change_username", username }));
}

function receiveUsernameChange(newUsername: string) {
    username.set(newUsername);
    echo(`Your username has been changed to ${newUsername}.`);
}

const WS_URL = "https://ws.imadoof.us/ws";
// const WS_URL = "ws://127.0.0.1:8000/ws";

let ws: WebSocket | null = null;

function connect() {
    ws = new WebSocket(WS_URL);
    ws.onopen = () => {
        chatStatus.set("Connected to chat server.");
    };
    ws.onclose = () => {
        chatStatus.set("Disconnected from chat server.");
        ws = null;
    };
    ws.onmessage = (data) => {
        const message = JSON.parse(data.data);
        if (!message || !message.type) return;

        if (message.type === "chat_message") receiveChat(message.username, message.message);
        else if (message.type === "system_message") echo(message.message);
        else if (message.type === "change_username") receiveUsernameChange(message.username);
    };
}

setInterval(() => {
    if (!isConnectedToChat()) {
        chatStatus.set("Connecting to chat server...");
        connect();
    }
}, 1000 * 10);

connect();
