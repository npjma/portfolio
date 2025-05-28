<script>
// import Console from '../lib/Console.svelte';
// import RPlace from '../lib/RPlace.svelte';

// const MY_TIME_PRETTY = Intl.DateTimeFormat('en-US', {
//     timeZone: 'America/Denver',
//     hour: 'numeric',
// }).format(new Date());
</script>

<svelte:head>
    <title>ImaDoofus</title>
</svelte:head>

<!-- <div class="flex flex-col-reverse sm:flex-row gap-2 sm:gap-4 sm:m-2 h-[calc(100vh-2rem)] max-h-[calc(100vh-2rem)]">
    <Console />
    <RPlace />
</div>

<header class="mx-4 p-4">
    <h1>502 TEAM</h1>
    <h2>THIS IS GOING TO BE A HUGE WIN, FOLKS</h2>
    <p>The YouTube thumbnail website has been giving 502 errors. So I (imadoof.us) made a new site that won't kick you, if you use this site you will automatically contribute to the url in the bottom left of the thumbnail.</p>
    <p>My Discord is @mobspawner</p>

    <details class="shadow rounded-lg">
        <summary class="cursor-pointer font-semibold p-4 rounded-l ease-in-out text-lg">What is the 502 Team?</summary>
        <enhanced:img src="/static/502.png" alt="502 error" class="float-right" />

        <p class="mb-6">
            LISTEN UP, EVERYONE. I KNOW YOU'VE ALL SEEN IT, YOU'VE ALL FELT IT, and let me tell you, it's a DISASTER. A <span class="text-blue-600 font-bold">502 ERROR</span>. That’s right, a <span class="text-blue-600 font-bold">502 BAD GATEWAY</span>. You can’t load anything. NOTHING. Pathetic, truly pathetic. This server? TOTAL failure. I’ve been refreshing this thing for HOURS. HOURS. And I get NOTHING but 502. SAD! But guess what? We're gonna fix it.
        </p>
    
        <p class="mb-6">
            Here’s the deal: I’m calling for a <span class="text-blue-600 font-bold">502 ERROR REVOLUTION</span>. And believe me, folks, this is going to be the <span class="text-blue-600 font-bold">BIGGEST</span> protest you’ve ever seen. We’re going to take the pixel grid, and we’re going to <span class="text-blue-600 font-bold">DRAW THE BIGGEST 502</span>. That’s right—<span class="text-blue-600 font-bold">BIGGEST. EVER.</span> HUGE. People are going to be talking about this 502. They won’t be able to escape it. EVERYONE will know what we did.
        </p>
    
        <p class="mb-6">
            I’m talking about a <span class="text-blue-600 font-bold">502</span> so massive, so BEAUTIFUL, that the server won’t be able to hide from it. When they look at that, they’ll know—we’re in charge now. This protest? IT'S GONNA BE <span class="text-blue-600 font-bold">YUGE</span>. You won’t believe how big this 502 is gonna be. Trust me. People are already talking about it. They’re saying it’s going to be the best 502 in the history of the internet.
        </p>
    
    
        <p class="mb-6">
            We’re not just refreshing for fun. We’re refreshing for <span class="text-blue-600 font-bold">JUSTICE</span>. We’re going to MAKE THIS SERVER PAY. Pay for every 502 error we’ve ever gotten. And when it finally loads? Well, it’s gonna be the best moment. The most beautiful victory you’ve ever seen. The server will be crying. “Why didn’t we fix this earlier?” Well, they didn’t. And now we’re HERE. We’re taking over, folks.
        </p>

        <p class="mb-6">
            <span class="text-blue-600 font-bold">DRAW THE 502</span>. MAKE IT <span class="text-blue-600 font-bold">HUGE</span>. LET 'EM KNOW.
        </p>
    </details>
</header> -->

<header class="mt-5 container mx-auto">
    <h1>Hi! I'm Roman.</h1>
    <p>I hope you're doing well. My name is Roman (nickname: <i>doofus</i>), I am an 18 year-old developer from the U.S.</p>
    <p>It's <b>{MY_TIME_PRETTY}</b> for me.</p>
    <br>
    <p>This site is barebones, a brief personal showcase. But, I'll be adding more!</p>
</header>

<section class="mt-5 container mx-auto">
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
<section class="mt-5 container mx-auto">
    <h2>My Socials</h2>
    <ul class="">
        <li>GitHub: <a href="https://github.com/ImaDoofus" target="_blank">ImaDoofus</a> </li>
        <li>Youtube: <a href="https://www.youtube.com/@ImaDoofus" target="_blank">@ImaDoofus</a></li>
        <li>Minecraft: ImaDoofus</li>
        <li>Discord: @mobspawner</li>
    </ul>
</section>
<section class="mt-5 container mx-auto">
    <h2>Core Skills (programming)</h2>
    <ul class="">
        <li><b>Languages:</b> TypeScript, HTML/CSS, Rust, Python</li>
        <li><b>Frameworks:</b> Svelte, Express</li>
        <li><b>Other:</b> Three.js, MongoDB, ChatTriggers</li>
    </ul>
</section>
<footer class="mt-5 container mx-auto"><p>© {new Date().getFullYear()} ImaDoofus</p></footer>