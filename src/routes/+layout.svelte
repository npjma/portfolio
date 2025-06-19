<script lang="ts">
import "../app.css";
import { SvelteToast } from '@zerodevx/svelte-toast'
const { children } = $props();
</script>

<SvelteToast />
<main class="dark:text-[#F4F5FA] text-[#0a0a0b] min-h-screen">
    <div class="md:w-full mx-auto flex flex-col justify-center p-2">
        {@render children()}
    </div>
    <footer class="mt-5 container mx-auto"><p><a href="https://imadoof.us">imadoof.us</a> © {new Date().getFullYear()} ImaDoofus</p></footer>
</main>