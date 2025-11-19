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
	// Đảm bảo kết nối DB
	await connectDB();

	const safePage = Math.max(1, page);
	const safeLimit = Math.max(1, Math.min(100, limit)); // Giới hạn tối đa 100 items/trang
	const skip = (safePage - 1) * safeLimit;

	// Đếm tổng số documents
	const total = await PaymentNotification.countDocuments({});
	const totalPages = Math.ceil(total / safeLimit);

	// Lấy notifications với phân trang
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


