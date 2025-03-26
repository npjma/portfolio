<script lang="ts">
    import { onMount } from "svelte";
    import { processChatMessage, chatHistory, connect } from "./chat";
    import { thumbnailStatus } from "./rplace.svelte.ts";

    let input = "";
    let inputRef: HTMLInputElement;
  
    onMount(() => {
      inputRef.focus();
connect();
    });
  
    function handleInput(event) {
      if (event.key === "Enter" && input.trim() !== "") {
        processChatMessage(input.trim());
        input = "";
      }
    }
  </script>
  
<div class="flex flex-col max-w-lg gap-2 max-h-screen">
    <div class="bg-black text-white font-mono p-2 overflow-y-auto border-2 border-gray-600">
    {$thumbnailStatus}
    </div>
    <label class="bg-black text-white font-mono p-2 overflow-y-auto border-2 border-gray-600 flex-grow">
    {#each $chatHistory as line, index}
        <p>&gt; <span>{line}</span></p>
    {/each}
    <input bind:value={input} on:keydown={handleInput} bind:this={inputRef} class="bg-black border-0 outline-0 w-full cursor-pointer" />
    </label>
</div>