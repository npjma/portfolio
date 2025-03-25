<script>
// import hljs from 'highlight.js';
// import javascript from 'highlight.js/lib/languages/javascript';
// import { onMount } from 'svelte';

// onMount(() => {
// hljs.registerLanguage('javascript', javascript);
// hljs.highlightAll();
// });


const MY_TIME_PRETTY = Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Denver',
    hour: 'numeric',
}).format(new Date());

</script>

<svelte:head>
    <title>ImaDoofus</title>
</svelte:head>
  
<header class="bg-red-500 px-6 py-2.5 rounded-lg">
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 class="font-semibold">Are you from "You can Change the Pixels on this Thumbnail." ?</h1>
        <p class="">
            Let's find something to draw, what should it be? 
        </p>
    </div>
    <enhanced:img src="/static/current.png" alt="current" class="w-auto" />
</header>

<header>
    <h1>Hi! I'm Roman.</h1>
    <p>I hope you're doing well. My name is Roman (nickname: <i>doofus</i>), I am an 18 year-old developer from the U.S.</p>
    <p>It's <b>{MY_TIME_PRETTY}</b> for me.</p>
    <br>
    <p>This site is barebones, a brief personal showcase. But, I'll be adding more!</p>
</header>

<section class="mt-5">
    <h2>My Projects</h2>
    <ul class="">
        <li><a href="https://housingeditor.com" target="_blank"><b>HousingEditor</b></a> An all-in-one Hypixel Housing tool-kit.
            <ul>
                <li>
                    On hiatus 2023-2024
                </li>
                <li>On-going rewrite 2025</li>
                <li>Join the <a href="https://discord.gg/pqmCrBxwfu" target="_blank">discord</a> for updates</li>
            </ul>
        </li>
        <li>
        <li>
            <h3><b>Housematica</b> - A multi-threaded genetic algorithm that generates an optimized list of <code>//set</code> commands from a <code>.schematic</code>. Releasing with the Housing Editor initial release.</h3>
        </li>
        <li>
            <h3><b>Other small projects</b></h3>
            <ul>
                <li>2024 custom "wordle" for my girlfriend</li>
                <li>2023 Python project that renders aesthetic iMessage text-bubbles</li>
                <li>2023 "Hexle" A wordle guess the color game.</li>
                <li>2021 "Skinatar" a "bitzel pfp" styled avatar generator.</li>
                <li>+ many other silly endeavors</li>
            </ul>
        </li>
    </ul>
</section>
<section class="mt-5">
    <h2>My Socials</h2>
    <ul class="">
        <li>GitHub: <a href="https://github.com/ImaDoofus" target="_blank">ImaDoofus</a> </li>
        <li>Youtube: <a href="https://www.youtube.com/@ImaDoofus" target="_blank">@ImaDoofus</a></li>
        <li>Minecraft: ImaDoofus</li>
        <li>Discord: @mobspawner</li>
    </ul>
</section>
<section class="mt-5">
    <h2>Core Skills (programming)</h2>
    <ul class="">
        <li><b>Languages:</b> TypeScript, HTML/CSS, Rust, Python</li>
        <li><b>Frameworks:</b> Svelte, Express</li>
        <li><b>Other:</b> Three.js, MongoDB, ChatTriggers</li>
    </ul>
</section>
<footer class="mt-5"><p>© {new Date().getFullYear()} ImaDoofus</p></footer>