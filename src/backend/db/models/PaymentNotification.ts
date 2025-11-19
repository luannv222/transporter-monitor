import mongoose, { Schema, Document } from 'mongoose';

export interface IPaymentNotification extends Document {
	// Thêm các trường phù hợp với collection của bạn
	// Ví dụ các trường thường có trong payment notifications:
	transactionId?: string;
	amount?: number;
	currency?: string;
	status?: string;
	paymentMethod?: string;
	userId?: string;
	orderId?: string;
	createdAt?: Date;
	updatedAt?: Date;
	// Thêm các trường khác tùy theo schema thực tế của bạn
	[key: string]: unknown;
}

const PaymentNotificationSchema = new Schema<IPaymentNotification>(
	{
		transactionId: { type: String },
		amount: { type: Number },
		currency: { type: String },
		status: { type: String },
		paymentMethod: { type: String },
		userId: { type: String },
		orderId: { type: String }
		// Thêm các trường khác tùy theo schema thực tế của collection
	},
	{
		timestamps: true,
		collection: 'paymentnotifications',
		strict: false // Cho phép các trường không được định nghĩa trong schema
	}
);

// Tạo model nếu chưa tồn tại, nếu đã tồn tại thì sử dụng lại
const PaymentNotification =
	mongoose.models.PaymentNotification ||
	mongoose.model<IPaymentNotification>('PaymentNotification', PaymentNotificationSchema);

export default PaymentNotification;
