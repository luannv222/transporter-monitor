<script lang="ts">
	import './layout.css'; // Tailwind + global styles

	let { children } = $props();
</script>

<div class="min-h-screen">
	<main class="flex min-h-screen flex-col">
		{@render children()}
	</main>
</div>
