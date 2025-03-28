<script lang="ts">
    import { onMount, tick } from "svelte";
    import { processChatMessage, chatHistory, onReceiveChatMessage } from "./chat";
    import { thumbnailStatus } from "./rplace.svelte.ts";

    let input = "";
    let inputRef: HTMLInputElement;
    let chatContainer: HTMLElement;
  
    let doAutoScroll = true;
    onMount(() => {
        inputRef.focus();
        onReceiveChatMessage.set(autoScroll)
    });

    async function autoScroll() {
      await tick();
      if (doAutoScroll) {
        chatContainer.scrollTo({ top: chatContainer.scrollHeight, behavior: "smooth" });
      }
    }
  
    function handleScroll(event: Event) {
      const target = event.target as HTMLElement;
      const distanceFromBottom = target.scrollHeight - target.scrollTop - target.clientHeight;
      const isAtBottom = distanceFromBottom <= inputRef.clientHeight + 1;
      doAutoScroll = isAtBottom;
    }

    function handleInput(event) {
      if (event.key === "Enter" && input.trim() !== "") {
        processChatMessage(input.trim());
        input = "";
      }
    }
  </script>
  
<div class="flex flex-col max-w-lg gap-2 max-h-64 sm:h-full sm:max-h-full font-mono">
    <div class="bg-black text-white p-2 border-2 border-gray-600">
    {$thumbnailStatus}
    </div>
    <div onscroll={handleScroll} bind:this={chatContainer} class="bg-black text-white p-2 overflow-y-auto border-2 border-gray-600 flex-grow flex flex-col">
      {#each $chatHistory as line, index}
          <p>&gt; <span>{line}</span></p>
      {/each}
    </div>
    <input bind:value={input} onkeydown={handleInput} bind:this={inputRef} class="bg-black text-white p-2 border-2 border-gray-600 outline-0 w-full cursor-pointer" placeholder=">" />
</div>