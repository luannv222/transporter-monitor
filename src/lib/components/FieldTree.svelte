<script lang="ts">
	export let value: unknown;
	export let fieldId: string;
	export let toggleExpand: (id: string) => void;
	export let isExpanded: (id: string) => boolean;
	export let getFieldId: (parentId: string, key: string) => string;
	export let isObject: (value: unknown) => boolean;
	export let isArray: (value: unknown) => boolean;

	function handleToggle(event: MouseEvent, childId: string) {
		event.stopPropagation();
		event.preventDefault();
		toggleExpand(childId);
	}

	function formatPrimitiveValue(val: unknown): string {
		if (val === null) return 'null';
		if (val === undefined) return 'undefined';
		if (typeof val === 'string') return `"${val}"`;
		if (typeof val === 'number') return String(val);
		if (typeof val === 'boolean') return String(val);
		return String(val);
	}

	function getValueColor(val: unknown): string {
		if (val === null || val === undefined) return 'text-gray-500';
		if (typeof val === 'string') return 'text-green-600';
		if (typeof val === 'number') return 'text-blue-600';
		if (typeof val === 'boolean') return 'text-purple-600';
		return 'text-gray-900';
	}
</script>

{#if isObject(value)}
	<div class="space-y-2">
		{#each Object.entries(value as Record<string, unknown>) as [childKey, childValue]}
			{@const childId = getFieldId(fieldId, childKey)}
			<div class="rounded-md border border-gray-200 p-2">
				<div class="flex items-center justify-between text-xs">
					<span class="font-semibold text-gray-700">{childKey}:</span>
					{#if isObject(childValue) || isArray(childValue)}
						<button
							type="button"
							onclick={(event) => handleToggle(event, childId)}
							class="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-indigo-600 transition-colors hover:bg-indigo-50"
						>
							<svg
								class="h-3 w-3 transition-transform {isExpanded(childId) ? 'rotate-90' : ''}"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M9 5l7 7-7 7"
								></path>
							</svg>
							{isExpanded(childId) ? 'Collapse' : 'Expand'}
						</button>
					{:else}
						<span class="{getValueColor(childValue)}">{formatPrimitiveValue(childValue)}</span>
					{/if}
				</div>
				{#if (isObject(childValue) || isArray(childValue)) && isExpanded(childId)}
					<div class="mt-2 border-l border-gray-200 pl-3">
						<svelte:self
							value={childValue}
							fieldId={childId}
							{toggleExpand}
							{isExpanded}
							{getFieldId}
							{isObject}
							{isArray}
						/>
					</div>
				{/if}
			</div>
		{/each}
	</div>
{:else if isArray(value)}
	<div class="space-y-2">
		{#each value as unknown[] as childValue, idx}
			{@const childId = getFieldId(fieldId, String(idx))}
			<div class="rounded-md border border-gray-200 p-2">
				<div class="flex items-center justify-between text-xs">
					<span class="font-semibold text-gray-700">[{idx}]:</span>
					{#if isObject(childValue) || isArray(childValue)}
						<button
							type="button"
							onclick={(event) => handleToggle(event, childId)}
							class="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-indigo-600 transition-colors hover:bg-indigo-50"
						>
							<svg
								class="h-3 w-3 transition-transform {isExpanded(childId) ? 'rotate-90' : ''}"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M9 5l7 7-7 7"
								></path>
							</svg>
							{isExpanded(childId) ? 'Collapse' : 'Expand'}
						</button>
					{:else}
						<span class="{getValueColor(childValue)}">{formatPrimitiveValue(childValue)}</span>
					{/if}
				</div>
				{#if (isObject(childValue) || isArray(childValue)) && isExpanded(childId)}
					<div class="mt-2 border-l border-gray-200 pl-3">
						<svelte:self
							value={childValue}
							fieldId={childId}
							{toggleExpand}
							{isExpanded}
							{getFieldId}
							{isObject}
							{isArray}
						/>
					</div>
				{/if}
			</div>
		{/each}
	</div>
{:else}
	<span class="text-xs {getValueColor(value)}">{formatPrimitiveValue(value)}</span>
{/if}
