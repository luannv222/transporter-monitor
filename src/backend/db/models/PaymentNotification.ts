import mongoose, { Schema, Document } from 'mongoose';

export interface IPaymentNotification extends Document {
	messageId?: string;
	platform?: string;
	rawData?: unknown;
	decodedData?: unknown;
	createdAt?: Date;
	updatedAt?: Date;
	[key: string]: unknown;
}

const PaymentNotificationSchema = new Schema<IPaymentNotification>(
	{
		messageId: { type: String },
		platform: { type: String },
		rawData: { type: Schema.Types.Mixed },
		decodedData: { type: Schema.Types.Mixed }
	},
	{
		timestamps: true,
		collection: 'paymentnotifications',
		strict: false
	}
);

// Tạo model nếu chưa tồn tại, nếu đã tồn tại thì sử dụng lại
const PaymentNotification =
	mongoose.models.PaymentNotification ||
	mongoose.model<IPaymentNotification>('PaymentNotification', PaymentNotificationSchema);

export default PaymentNotification;
