import { get, writable } from "svelte/store";

export const username = writable<string>(`User${Math.floor(Math.random() * 10000)}`);
export const chatHistory = writable<string[]>(["Welcome to the Team 502 chat. Type '/help' for commands.", "Team chat coming soon once I code the backend."]);

export function processChatMessage(chatMessage: string) {
    if (chatMessage.startsWith('/')) {
        processCommand(chatMessage);
    }

    else {
        chatHistory.update(history => [...history, `<${get(username)}> ${chatMessage}`, "This message was not delivered."]);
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
            if (newUsername.length > 16) {
                response = ["Username must be 16 characters or less."];
                return;
            }
            username.set(args);
            response = [`Username changed to ${newUsername}.`];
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