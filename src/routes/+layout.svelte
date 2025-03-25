<script lang="ts">
import "../app.css";
const { children } = $props();
</script>

<main class="dark:bg-[#0a0a0b] bg-[#F4F5FA] dark:text-[#F4F5FA] text-[#0a0a0b] min-h-screen">
    <div class="container p-4 md:w-full mx-auto flex flex-col justify-center ">
        {@render children()}
    </div>
</main>
