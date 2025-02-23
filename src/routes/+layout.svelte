<script lang="ts">
import "../app.css";
const { children } = $props();
</script>

<main class="dark:bg-[#0a0a0b] bg-[#F4F5FA] dark:text-[#F4F5FA] text-[#0a0a0b]">
    <div class="container w-1/2 mx-auto h-screen flex flex-col justify-center ">
        {@render children()}
    </div>
</main>
