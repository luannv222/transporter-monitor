<script lang="ts">
	import { goto } from '$app/navigation';
	import ExpandableValue from '$lib/components/ExpandableValue.svelte';
	import type { IPaymentNotification } from '$backend/db/models/PaymentNotification';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let notifications = $derived(data.notifications as IPaymentNotification[]);
	let pagination = $derived(data.pagination);

	// Object để lưu trạng thái expanded của các object fields
	let expandedFields: Record<string, boolean> = $state({});

	// Danh sách cột (key) hiển thị theo thứ tự ưu tiên, tự động thêm key mới vào cuối
	const preferredOrder = [
		'transactionId',
		'status',
		'amount',
		'currency',
		'paymentMethod',
		'userId',
		'orderId',
		'createdAt',
		'updatedAt'
	];

	let columns = $derived.by(() => {
		if (!notifications || notifications.length === 0) return [];

		const allKeys = new Set<string>();

		for (const notification of notifications) {
			for (const key of Object.keys(notification)) {
				if (key === '__v' || key === '_id') continue;
				allKeys.add(key);
			}
		}

		const result: string[] = [];

		// Đầu tiên thêm các key ưu tiên nếu có
		for (const key of preferredOrder) {
			if (allKeys.has(key)) {
				result.push(key);
				allKeys.delete(key);
			}
		}

		// Sau đó thêm các key còn lại (bao gồm key mới)
		for (const key of allKeys) {
			result.push(key);
		}

		return result;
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

	function toggleExpand(fieldId: string) {
		expandedFields[fieldId] = !expandedFields[fieldId];
	}

	function isExpanded(fieldId: string): boolean {
		return expandedFields[fieldId] ?? false;
	}

	function getFieldId(notificationId: string, key: string): string {
		return `${notificationId}-${key}`;
	}

	function getValue(obj: unknown, key: string): unknown {
		if (obj && typeof obj === 'object' && key in obj) {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			return (obj as any)[key];
		}
		return undefined;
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
	<title>Payment Notifications</title>
</svelte:head>

<div
	class="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 px-2 py-4 sm:px-4 lg:px-6"
>
	<div class="mx-auto w-full max-w-full">
		<!-- Header -->
		<div class="mb-4 flex flex-col gap-2 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
			<div>
				<h1 class="text-2xl font-bold text-gray-900 sm:text-3xl">Payment Notifications</h1>
				<p class="mt-1 text-sm text-gray-600 sm:text-base">
					Showing {notifications.length} of {pagination.total} notifications
				</p>
			</div>
			<div class="text-xs text-gray-500 sm:text-sm">
				Showing {notifications.length} of {pagination.total} notifications • Page {pagination.page}/{pagination.totalPages}
			</div>
		</div>

		{#if notifications && notifications.length > 0}
			<!-- Bảng full màn, mỗi notification là 1 row, mỗi key là 1 column -->
			<div class="mb-6 overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
				<table class="min-w-full border-separate border-spacing-0">
					<thead class="bg-gray-50">
						<tr>
							<!-- Cột số thứ tự -->
							<th
								class="sticky top-0 z-10 border-b border-gray-200 bg-gray-50 px-3 py-3 text-left text-xs font-semibold tracking-wide text-gray-500 uppercase first:rounded-tl-xl"
							>
								#
							</th>
							{#each columns as col}
								<th
									class="sticky top-0 z-10 border-b border-gray-200 bg-gray-50 px-3 py-3 text-left text-xs font-semibold tracking-wide text-gray-500 uppercase last:rounded-tr-xl"
								>
									<span class="inline-flex items-center gap-1">
										{col}
										{#if col === 'status'}
											<span
												class="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-medium text-indigo-700"
												>status</span
											>
										{/if}
									</span>
								</th>
							{/each}
						</tr>
					</thead>
					<tbody class="divide-y divide-gray-100">
						{#each notifications as notification, i (notification._id)}
							<tr class="hover:bg-indigo-50/40">
								<td class="px-3 py-3 align-top text-xs font-medium text-gray-500">
									{(pagination.page - 1) * pagination.limit + i + 1}
								</td>
								{#each columns as key}
									{@const value = getValue(notification, key)}
									{@const fieldId = getFieldId(String(notification._id), key)}
									<td
										class="max-w-xs px-3 py-3 align-top text-xs text-gray-800 sm:max-w-sm lg:max-w-md"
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
										{:else if key === 'createdAt' || key === 'updatedAt'}
											{#if value}
												<span class="text-xs text-gray-600">
													{new Date(String(value)).toLocaleString()}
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

			<!-- Pagination -->
			{#if pagination.totalPages > 1}
				<div class="rounded-xl border border-gray-200 bg-white px-4 py-4 shadow-sm">
					<div class="flex items-center justify-between">
						<!-- Previous Button -->
						<button
							onclick={() => goToPage(pagination.page - 1)}
							disabled={!pagination.hasPrevPage}
							class="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
						>
							<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M15 19l-7-7 7-7"
								></path>
							</svg>
							Previous
						</button>

						<!-- Page Numbers -->
						<div class="flex items-center gap-1">
							{#each pageNumbers as pageNum}
								{#if pageNum === -1}
									<span class="px-2 text-gray-400">...</span>
								{:else}
									<button
										onclick={() => goToPage(pageNum)}
										class="min-w-[40px] rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 {pagination.page ===
										pageNum
											? 'bg-indigo-600 text-white shadow-md'
											: 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'}"
									>
										{pageNum}
									</button>
								{/if}
							{/each}
						</div>

						<!-- Next Button -->
						<button
							onclick={() => goToPage(pagination.page + 1)}
							disabled={!pagination.hasNextPage}
							class="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
						>
							Next
							<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M9 5l7 7-7 7"
								></path>
							</svg>
						</button>
					</div>

					<!-- Page Info -->
					<div class="mt-4 text-center text-sm text-gray-600">
						Page {pagination.page} of {pagination.totalPages} • {pagination.total} total notifications
					</div>
				</div>
			{/if}
		{:else}
			<!-- Empty State -->
			<div class="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
				<svg
					class="mx-auto h-12 w-12 text-gray-400"
					fill="none"
					stroke="currentColor"
					viewBox="0 0 24 24"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
					></path>
				</svg>
				<h3 class="mt-4 text-lg font-medium text-gray-900">No payment notifications found</h3>
				<p class="mt-2 text-sm text-gray-500">
					There are no notifications to display at this time.
				</p>
			</div>
		{/if}
	</div>
</div>
