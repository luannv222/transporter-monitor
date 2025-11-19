import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getPaymentNotifications } from '$backend/services/paymentNotifications';

export const load = (async ({ url }) => {
	try {
		const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10));
		const limit = Math.max(1, Math.min(100, parseInt(url.searchParams.get('limit') || '10', 10)));

		const result = await getPaymentNotifications(page, limit);

		return result;
	} catch (err) {
		console.error('Error loading payment notifications:', err);
		throw error(500, {
			message: 'Failed to load payment notifications'
		});
	}
}) satisfies PageServerLoad;
