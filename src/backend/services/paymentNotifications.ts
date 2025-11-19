import connectDB from '$backend/db/connect';
import PaymentNotification, {
	type IPaymentNotification
} from '$backend/db/models/PaymentNotification';

export interface PaymentNotificationsResult {
	notifications: IPaymentNotification[];
	pagination: {
		page: number;
		limit: number;
		total: number;
		totalPages: number;
		hasNextPage: boolean;
		hasPrevPage: boolean;
	};
}

export async function getPaymentNotifications(
	page: number,
	limit: number
): Promise<PaymentNotificationsResult> {
	await connectDB();

	const safePage = Math.max(1, page);
	const safeLimit = Math.max(1, Math.min(100, limit));
	const skip = (safePage - 1) * safeLimit;

	const total = await PaymentNotification.countDocuments({});
	const totalPages = Math.ceil(total / safeLimit);

	const notifications = await PaymentNotification.find({})
		.sort({ createdAt: -1 })
		.skip(skip)
		.limit(safeLimit)
		.lean();

	return {
		notifications: JSON.parse(JSON.stringify(notifications)) as IPaymentNotification[],
		pagination: {
			page: safePage,
			limit: safeLimit,
			total,
			totalPages,
			hasNextPage: safePage < totalPages,
			hasPrevPage: safePage > 1
		}
	};
}
