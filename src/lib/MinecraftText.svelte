<script>
import ParsedMinecraftText from '$lib/MinecraftTextParser'

let { text = 'default', format = true, class: className = '', shadow = true } = $props()

let parsedText = $derived(new ParsedMinecraftText(text))
</script>

<div class={className}>
	{#if format}
		{#each parsedText.parts as part}
		<!-- TODO: migrate to svelte new clsx -->
			<span
				class:font-bold={part.bold}
				class:italic={part.italic}
				class:underline={part.underlined}
				class:line-through={part.strikethrough}

				style:color={part.textColor}
				style:text-shadow={shadow ? `0.125em 0.125em 0 ${part.shadowColor}` : ""}
				class="font-minecraft decoration-2"
			>{part.text}</span>
		{/each}
	{:else}
		<span>{text}</span>
	{/if}
</div>
