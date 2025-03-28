import { get, writable } from "svelte/store";
import { autoContribute } from "./rplace.svelte.ts";

export const username = writable<string>("");
export const chatHistory = writable<string[]>(["Welcome to 502 Team chat! Type '/help' for a list of commands."]);
export const onReceiveMessage = writable<(message: string) => void>((_message) => {});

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

    switch (command) {
        case '/help':
            response = [
                "Available commands:",
                "/help - Show this help message",
                "/clear - Clear chat history",
                "/contribute - Toggle auto-contributions",
                "/username [newName] - Change your username",
                "/join - Connect to chat server",
                "/leave - Disconnect from chat server"
            ];
            break;
    
        case '/join':
            response = ["Connecting to chat server..."];
            connect();
            break;
    
        case '/leave':
            if (ws && ws.readyState === WebSocket.OPEN) {
                ws.close();
                response = ["Disconnected from chat server."];
            } else {
                response = ["You are not connected to the chat server. Type '/join' to connect."];
            }
            break;
    
        case '/clear':
            chatHistory.set([]);
            response = ["Chat history cleared."];
            break;
    
        case '/contribute':
            autoContribute.update(current => !current);
            response = [`Auto-contribute is now ${!autoContribute ? "enabled" : "disabled"}.`];
            break;
    
        case '/username':
            if (args) {
                const newUsername = args.split(' ')[0];
                response = ["Attempting to change username..."];
                changeName(newUsername);
            } else {
                response = ["Usage: /username [newName]"];
            }
            break;

        case '/login':
            if (args) {
                const password = args.split(' ')[0];
                response = ["Attempting to login..."];
                sendLogin(password);
            } else {
                response = ["Usage: /login [password]"];
            }
            break;

        case '/ban':
            if (args) {
                const banUsername = args.split(' ')[0];
                response = [`Attempting to ban user: ${banUsername}...`];
                sendBanUser(banUsername);
            } else {
                response = ["Usage: /ban [username]"];
            }
            break;
    
        default:
            response = [`Unknown command: ${command}. Type '/help' for a list of commands.`];
            break;
    }
    
    chatHistory.update(history => [...history, `${commandText}`, ...response]);
    get(onReceiveMessage)(response.join('\n'));
}

export function echo(message: string) {
    chatHistory.update(history => [...history, message]);
    get(onReceiveMessage)(message);
}

function isConnectedToChat() {
    return ws !== null && ws.readyState === WebSocket.OPEN;
}

function sendLogin(password: string) {
    if (!ws || !isConnectedToChat()) return notConnected();
    ws.send(JSON.stringify({ type: "login_admin", password }));
}

function sendBanUser(username: string) {
    if (!ws || !isConnectedToChat()) return notConnected();
    ws.send(JSON.stringify({ type: "ban_user", username }));
}

function sendChat(message: string) {
    if (!ws || !isConnectedToChat()) return notConnected();
    ws.send(JSON.stringify({ type: "chat_message", message }));
}

function receiveChat(username: string, message: string) {
    chatHistory.update(history => [...history, `&7<${username}&7> ${message}`]);
    get(onReceiveMessage)(message);
}

function changeName(username: string) {
    if (!ws || !isConnectedToChat()) return notConnected();
    ws.send(JSON.stringify({ type: "change_username", username }));
}

function notConnected() {
    echo("You are not connected to the chat server. Type '/join' to connect.");
}

function receiveUsernameChange(newUsername: string) {
    username.set(newUsername);
    echo(`Your username has been changed to ${newUsername}.`);
}


const WS_URL = "https://ws.imadoof.us/ws";
// const WS_URL = "http://76.140.2.100:8000/ws";

let ws: WebSocket | null = null;

export function connect() {
    ws = new WebSocket(WS_URL);
    ws.onclose = () => {
        echo("Disconnected from chat server.");
    }
    ws.onmessage = (data) => {
        const message = JSON.parse(data.data);
        if (!message || !message.type) return;

        if (message.type === "chat_message") receiveChat(message.username, message.message);
        else if (message.type === "system_message") echo(message.message);
        else if (message.type === "change_username") receiveUsernameChange(message.username);
    };
}

setInterval(() => {
    const tryingToConnect = ws && ws.readyState === WebSocket.CONNECTING;
    if (!(isConnectedToChat() || tryingToConnect)) {
        echo("Connecting to chat server...");
        connect();
    }
}, 1000 * 5);