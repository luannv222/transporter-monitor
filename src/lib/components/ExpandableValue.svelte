<script lang="ts">
	import FieldTree from '$lib/components/FieldTree.svelte';

	export let value: unknown;
	export let fieldId: string;
	export let toggleExpand: (id: string) => void;
	export let isExpanded: (id: string) => boolean;
	export let getFieldId: (parentId: string, key: string) => string;
	export let isObject: (value: unknown) => boolean;
	export let isArray: (value: unknown) => boolean;

	function handleToggle(event: MouseEvent) {
		event.stopPropagation();
		event.preventDefault();
		toggleExpand(fieldId);
	}

	function formatPrimitiveValue(val: unknown): string {
		if (val === null) return 'null';
		if (val === undefined) return 'undefined';
		if (typeof val === 'string') return val;
		if (typeof val === 'number') return String(val);
		if (typeof val === 'boolean') return String(val);
		return String(val);
	}
</script>

{#if !isObject(value) && !isArray(value)}
	<span class="block text-xs break-words">{formatPrimitiveValue(value)}</span>
{:else}
	<div class="flex flex-col gap-1 text-left">
		<button
			type="button"
			onclick={handleToggle}
			class="inline-flex items-center gap-1 self-start rounded px-2 py-1 text-[11px] font-medium text-indigo-600 transition-colors hover:bg-indigo-50"
		>
			<svg
				class="h-3 w-3 transition-transform {isExpanded(fieldId) ? 'rotate-90' : ''}"
				fill="none"
				stroke="currentColor"
				viewBox="0 0 24 24"
			>
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"
				></path>
			</svg>
			{isExpanded(fieldId) ? 'Collapse' : 'Expand'}
		</button>

		{#if isExpanded(fieldId)}
			<div
				class="mt-1 max-h-64 overflow-auto rounded-md bg-gray-50 p-3 text-left font-mono text-xs"
			>
				<FieldTree
					{value}
					{fieldId}
					{toggleExpand}
					{isExpanded}
					{getFieldId}
					{isObject}
					{isArray}
				/>
			</div>
		{/if}
	</div>
{/if}
