<script>
// import hljs from 'highlight.js';
// import javascript from 'highlight.js/lib/languages/javascript';
// import { onMount } from 'svelte';

// onMount(() => {
// hljs.registerLanguage('javascript', javascript);
// hljs.highlightAll();
// });
import { onDestroy, onMount } from 'svelte';

const MY_TIME_PRETTY = Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Denver',
    hour: 'numeric',
}).format(new Date());

let count = 52; // Initial count
let interval;
let currentTime = new Date(); // Current time
let timeDifferenceInMinutes = 0; // Time difference in minutes

// Set the start time to 2:30 AM MT on the same date as current time
let startTime = new Date(); // Start time: 2:30 AM MT
startTime.setUTCHours(10, 40, 0, 0); // 2:30 AM MT is 8:30 AM UTC

timeDifferenceInMinutes = Math.floor((currentTime - startTime) / (1000 * 60));

let hasJoined = false;
function joinRevolution() {
    if (!hasJoined) {
        count += 1; // Increment count when the button is clicked
        hasJoined = true; // Prevent further increments
    }
}
// Function to calculate the count based on the time difference
const updateCount = () => {
    console.log(timeDifferenceInMinutes)
    count = (timeDifferenceInMinutes * 3); // Increase count by 3 people per minute
};

// Update count every minute
const startCounting = () => {
interval = setInterval(() => {
    updateCount();
}, 60000); // Update every 1 minute
};

onMount(() => {
    updateCount();
    startCounting();
});

onDestroy(() => {
clearInterval(interval);
});

</script>

<svelte:head>
    <title>ImaDoofus</title>
</svelte:head>
  
<header class="bg-red-500 p-4">
    <enhanced:img src="/static/protest.png" alt="current" class="w-auto" />
    <h1 class="font-semibold">"You can Change the Pixels on this Thumbnail."?</h1>
    <h1 class="text-4xl font-extrabold mb-8">502 ERROR REVOLUTION – THIS IS GOING TO BE A HUGE WIN, FOLKS</h1>
    <h2>FIGHT THE COMMON ENEMY: 502 ERRORS</h2>

    <div class="grid grid-cols-2">
        <div>

            <div class="text-xl font-semibold mb-6">
                LISTEN UP, EVERYONE. I KNOW YOU'VE ALL SEEN IT, YOU'VE ALL FELT IT, and let me tell you, it's a DISASTER. A <span class="text-blue-600 font-bold">502 ERROR</span>. That’s right, a <span class="text-blue-600 font-bold">502 BAD GATEWAY</span>. You can’t load anything. NOTHING. Pathetic, folks, truly pathetic. This server? TOTAL failure. I’ve been refreshing this thing for HOURS. HOURS. And I get NOTHING but 502. SAD! But guess what? We're gonna fix it.
            </div>
        
            <div class="text-xl font-semibold mb-6">
                Here’s the deal: I’m calling for a <span class="text-blue-600 font-bold">502 ERROR REVOLUTION</span>. And believe me, folks, this is going to be the <span class="text-blue-600 font-bold">BIGGEST</span> protest you’ve ever seen. We’re going to take the pixel grid, and we’re going to <span class="text-blue-600 font-bold">DRAW THE BIGGEST 502</span>. That’s right—<span class="text-blue-600 font-bold">BIGGEST. EVER.</span> HUGE. People are going to be talking about this 502. They won’t be able to escape it. EVERYONE will know what we did.
            </div>
        
            <div class="text-xl font-semibold mb-6">
                I’m talking about a <span class="text-blue-600 font-bold">502</span> so massive, so BEAUTIFUL, that the server won’t be able to hide from it. When they look at that, they’ll know—we’re in charge now. This protest? IT'S GONNA BE <span class="text-blue-600 font-bold">YUGE</span>. You won’t believe how big this 502 is gonna be. Trust me. People are already talking about it. They’re saying it’s going to be the best 502 in the history of the internet.
            </div>
        
        
            <div class="text-xl font-semibold mb-6">
                We’re not just refreshing for fun. We’re refreshing for <span class="text-blue-600 font-bold">JUSTICE</span>. We’re going to MAKE THIS SERVER PAY. Pay for every 502 error we’ve ever gotten. And when it finally loads? Well, it’s gonna be the best moment. The most beautiful victory you’ve ever seen. The server will be crying. “Why didn’t we fix this earlier?” Well, they didn’t. And now we’re HERE. We’re taking over, folks.
            </div>
        
            <div class="text-xl font-semibold mb-6">
                Here’s what I want you to do: open up that pixel grid. DRAW THE BIGGEST 502. MAKE IT <span class="text-blue-600 font-bold">YUGE</span>. Make it <span class="text-blue-600 font-bold">HUGE</span>. I want this thing so big that the server can’t ignore it. <span class="text-blue-600 font-bold text-4xl">502 BAD GATEWAY</span>? More like <span class="text-blue-600 font-bold text-4xl">502 VICTORY GATEWAY</span>.
            </div>
        
            <div class="text-xl font-semibold mb-6">
                SPREAD THIS EVERYWHERE. GET THE WORD OUT. The 502 ERROR REVOLUTION is coming, and it’s going to be <span class="text-blue-600 font-bold">HUUUUGE</span>.
            </div>
        
            <div class="text-4xl font-bold text-green-600 mb-6">
                #502ERRORREVOLUTION
            </div>
        </div>
        <div>
            <div class="text-xl font-semibold mb-6">
                <span class="text-blue-600 font-bold">DRAW THE 502</span>. MAKE IT <span class="text-blue-600 font-bold">YUGE</span>. LET 'EM KNOW.
            </div>
            <div class="flex">
                <enhanced:img src="/static/most_white.png" alt="qr code" class="" width=500 style="image-rendering: pixelated;" /> 
                <enhanced:img src="/static/502.png" alt="502 error" class="w-auto" />
            </div>
                
            <div>
                <button on:click={joinRevolution} class="bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition mb-6">
                    JOIN THE 502 PROTEST
                </button>
                <p class="font-bold text-2xl"><span class="text-blue-600">{count}</span> people have already joined.</p>
            </div>
        </div>
    </div>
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