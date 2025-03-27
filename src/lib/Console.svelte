<script lang="ts">
    import { onMount } from "svelte";
    import { processChatMessage, chatHistory, connect, onReceiveChatMessage } from "./chat";
    import { thumbnailStatus } from "./rplace.svelte.ts";

    let input = "";
    let inputRef: HTMLInputElement;
  
    let doAutoScroll = true;
    onMount(() => {
        inputRef.focus();
        connect();
        onReceiveChatMessage.set(autoScroll)
    });

    function autoScroll() {
      if (inputRef) {
        inputRef.scrollIntoView({ behavior: "smooth", block: "end" });
      }
    }
  
    function handleScroll(event: Event) {
      const target = event.target as HTMLElement;
      if (target.scrollTop + target.clientHeight >= target.scrollHeight) {
        doAutoScroll = true;
      } else {
        doAutoScroll = false;
      }
    }

    function handleInput(event) {
      if (event.key === "Enter" && input.trim() !== "") {
        processChatMessage(input.trim());
        input = "";
      }
    }
  </script>
  
<div class="flex flex-col max-w-lg gap-2 h-full">
    <div class="bg-black text-white font-mono p-2 border-2 border-gray-600">
    {$thumbnailStatus}
    </div>
    <label class="bg-black text-white font-mono p-2 overflow-y-auto border-2 border-gray-600 flex-grow">
    {#each $chatHistory as line, index}
        <p>&gt; <span>{line}</span></p>
    {/each}
    <input bind:value={input} onkeydown={handleInput} onscroll={handleScroll} bind:this={inputRef} class="bg-black border-0 outline-0 w-full cursor-pointer" />
    </label>
</div>