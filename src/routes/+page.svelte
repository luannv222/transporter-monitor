<script lang="ts">
	import { goto } from '$app/navigation';
	import ExpandableValue from '$lib/components/ExpandableValue.svelte';
	import type { IEndpointCall } from '$backend/db/models/EndpointCall';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let endpointCalls = $derived(data.endpointCalls as IEndpointCall[]);
	let pagination = $derived(data.pagination);

	let expandedFields: Record<string, boolean> = $state({});

	let columns = $derived.by(() => {
		if (!endpointCalls || endpointCalls.length === 0) return [];

		const ordered: string[] = [];
		const seen = new Set<string>();

		for (const call of endpointCalls) {
			for (const key of Object.keys(call)) {
				if (key === '_id' || key === '__v') continue;
				if (!seen.has(key)) {
					seen.add(key);
					ordered.push(key);
				}
			}
		}

		return ordered;
	});

	function getStatusColor(status: string | undefined): string {
		if (!status) return 'bg-gray-100 text-gray-700';
		const s = status.toLowerCase();
		if (s === 'success' || s === 'completed') return 'bg-green-100 text-green-800';
		if (s === 'pending') return 'bg-yellow-100 text-yellow-800';
		if (s === 'failed' || s === 'error') return 'bg-red-100 text-red-800';
		return 'bg-blue-100 text-blue-800';
	}

	function goToPage(page: number) {
		const url = new URL(window.location.href);
		url.searchParams.set('page', page.toString());
		goto(url.pathname + url.search, { noScroll: false });
	}

	function isObject(value: unknown): boolean {
		return (
			value !== null &&
			typeof value === 'object' &&
			!Array.isArray(value) &&
			!(value instanceof Date)
		);
	}

	function isArray(value: unknown): boolean {
		return Array.isArray(value);
	}

	function getValue(obj: unknown, key: string): unknown {
		if (obj && typeof obj === 'object' && key in obj) {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			return (obj as any)[key];
		}
		return undefined;
	}

	function getFieldId(id: string, key: string): string {
		return `${id}-${key}`;
	}

	function toggleExpand(fieldId: string) {
		expandedFields[fieldId] = !expandedFields[fieldId];
	}

	function isExpanded(fieldId: string): boolean {
		return expandedFields[fieldId] ?? false;
	}

	function openPaymentNotifications(call: IEndpointCall) {
		const messageId = (call as any).messageId as string | undefined;
		if (messageId) {
			goto(`/payment-notifications?messageId=${encodeURIComponent(messageId)}`);
		} else {
			goto('/payment-notifications');
		}
	}

	let pageNumbers = $derived.by(() => {
		const current = pagination.page;
		const total = pagination.totalPages;
		const pages: number[] = [];

		if (total <= 7) {
			// Hiển thị tất cả các trang nếu <= 7
			for (let i = 1; i <= total; i++) {
				pages.push(i);
			}
		} else {
			// Logic hiển thị trang với ellipsis
			if (current <= 3) {
				for (let i = 1; i <= 5; i++) {
					pages.push(i);
				}
				pages.push(-1); // Ellipsis
				pages.push(total);
			} else if (current >= total - 2) {
				pages.push(1);
				pages.push(-1); // Ellipsis
				for (let i = total - 4; i <= total; i++) {
					pages.push(i);
				}
			} else {
				pages.push(1);
				pages.push(-1); // Ellipsis
				for (let i = current - 1; i <= current + 1; i++) {
					pages.push(i);
				}
				pages.push(-1); // Ellipsis
				pages.push(total);
			}
		}

		return pages;
	});
</script>

<svelte:head>
	<title>Endpoint Calls</title>
</svelte:head>

<section class="bg-gray-50 py-3 sm:py-5">
	<div class="mx-auto px-2 sm:px-4 lg:px-12">
		<div class="relative overflow-hidden rounded-xl bg-white shadow-md">
			<div
				class="flex flex-col space-y-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between lg:space-y-0 lg:space-x-4"
			>
				<div class="flex flex-1 items-center space-x-4 text-sm sm:text-base">
					<h5 class="flex items-center gap-1 font-semibold text-gray-900">
						<span class="text-gray-500">Endpoint calls:</span>
						<span>{pagination.total}</span>
					</h5>
					<h5 class="flex items-center gap-1 font-semibold text-gray-900">
						<span class="text-gray-500">Page:</span>
						<span>{pagination.page}/{pagination.totalPages}</span>
					</h5>
				</div>
				<div
					class="flex flex-col space-y-3 text-sm md:flex-row md:items-center md:space-y-0 md:space-x-3"
				>
					<button
						type="button"
						class="flex items-center justify-center rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-900 transition hover:bg-gray-100 hover:text-indigo-700 focus:ring-4 focus:ring-gray-200 focus:outline-none"
					>
						<svg class="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="1.5"
								d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
							/>
						</svg>
						Refresh ({endpointCalls.length}/{pagination.total})
					</button>
				</div>
			</div>

			{#if endpointCalls && endpointCalls.length > 0}
				<div class="overflow-x-auto">
					<table class="w-full text-left text-sm text-gray-600">
						<thead class="bg-gray-50 text-xs text-gray-500 uppercase">
							<tr>
								<th scope="col" class="px-4 py-3">#</th>
								{#each columns as col}
									<th scope="col" class="px-4 py-3">
										<span class="inline-flex items-center gap-1">{col}</span>
									</th>
								{/each}
							</tr>
						</thead>
						<tbody>
							{#each endpointCalls as call, i (call._id)}
								<tr
									class="cursor-pointer border-b border-gray-100 hover:bg-gray-50"
									onclick={() => openPaymentNotifications(call)}
								>
									<td class="px-4 py-3 text-xs font-semibold text-gray-700">
										{(pagination.page - 1) * pagination.limit + i + 1}
									</td>
									{#each columns as key}
										{@const value = getValue(call, key)}
										{@const fieldId = getFieldId(String(call._id), key)}
										<td
											class="max-w-xs px-4 py-3 align-top text-xs text-gray-800 sm:max-w-sm lg:max-w-md"
										>
											{#if key === 'status'}
												{#if value}
													<span
														class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium {getStatusColor(
															String(value)
														)}"
													>
														{String(value)}
													</span>
												{/if}
											{:else}
												<ExpandableValue
													{value}
													{fieldId}
													{toggleExpand}
													{isExpanded}
													{getFieldId}
													{isObject}
													{isArray}
												/>
											{/if}
										</td>
									{/each}
								</tr>
							{/each}
						</tbody>
					</table>
				</div>

				{#if pagination.totalPages > 1}
					<nav
						class="flex flex-col items-start justify-between space-y-3 px-4 py-4 text-sm md:flex-row md:items-center md:space-y-0"
						aria-label="Table navigation"
					>
						<span class="text-gray-500">
							Showing
							<span class="font-semibold text-gray-900">
								{(pagination.page - 1) * pagination.limit + 1}-
								{Math.min(pagination.page * pagination.limit, pagination.total)}
							</span>
							of
							<span class="font-semibold text-gray-900">{pagination.total}</span>
						</span>
						<ul class="inline-flex -space-x-px text-sm">
							<li>
								<button
									class="flex items-center justify-center rounded-l-lg border border-gray-300 bg-white px-3 py-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
									onclick={() => goToPage(pagination.page - 1)}
									disabled={!pagination.hasPrevPage}
								>
									<span class="sr-only">Previous</span>
									<svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
										<path
											fill-rule="evenodd"
											d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
											clip-rule="evenodd"
										/>
									</svg>
								</button>
							</li>
							{#each pageNumbers as pageNum}
								{#if pageNum === -1}
									<li>
										<span
											class="flex items-center justify-center border border-gray-300 bg-white px-3 py-2 text-sm text-gray-500"
											>...</span
										>
									</li>
								{:else}
									<li>
										<button
											class="flex items-center justify-center border px-3 py-2 text-sm {pagination.page ===
											pageNum
												? 'z-10 border-indigo-300 bg-indigo-50 text-indigo-700'
												: 'border-gray-300 bg-white text-gray-500 hover:bg-gray-100 hover:text-gray-700'}"
											onclick={() => goToPage(pageNum)}
										>
											{pageNum}
										</button>
									</li>
								{/if}
							{/each}
							<li>
								<button
									class="flex items-center justify-center rounded-r-lg border border-gray-300 bg-white px-3 py-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
									onclick={() => goToPage(pagination.page + 1)}
									disabled={!pagination.hasNextPage}
								>
									<span class="sr-only">Next</span>
									<svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
										<path
											fill-rule="evenodd"
											d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
											clip-rule="evenodd"
										/>
									</svg>
								</button>
							</li>
						</ul>
					</nav>
				{/if}
			{:else}
				<div class="px-6 pt-6 pb-10 text-center">
					<svg
						class="mx-auto h-12 w-12 text-gray-400"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
						></path>
					</svg>
					<h3 class="mt-4 text-lg font-medium text-gray-900">No endpoint calls</h3>
					<p class="mt-2 text-sm text-gray-500">There are no calls to display right now.</p>
				</div>
			{/if}
		</div>
	</div>
</section>
