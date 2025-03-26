<script lang="ts">
    import { onMount } from "svelte";
    import { processChatMessage, chatHistory, chatStatus } from "./chat";
    import { thumbnailStatus } from "./rplace";

    let input = "";
    let inputRef: HTMLInputElement;
  
    onMount(() => {
      inputRef.focus();
    });
  
    function handleInput(event) {
      if (event.key === "Enter" && input.trim() !== "") {
        processChatMessage(input.trim());
        input = "";
      }
    }
  </script>
  
<div class="flex flex-col max-w-2xl gap-2">
    <div class="bg-black text-white font-mono p-2 overflow-y-auto border-2 border-gray-600">
    {$thumbnailStatus}
    </div>
    <div class="bg-black text-white font-mono p-2 overflow-y-auto border-2 border-gray-600">
    {$chatStatus}
    </div>
    <label class="bg-black text-white font-mono p-2 overflow-y-auto border-2 border-gray-600 flex-grow">
    {#each $chatHistory as line, index}
        <p>{line}</p>
    {/each}
    <div class="flex">
        <span>&gt; </span>
        <input bind:value={input} on:keydown={handleInput} bind:this={inputRef} class="bg-black border-0 outline-0 w-full cursor-pointer" />
    </div>
    </label>
</div>