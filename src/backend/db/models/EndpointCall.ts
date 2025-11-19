import mongoose, { Schema, Document } from 'mongoose';

export interface IEndpointCall extends Document {
	endpoint?: string;
	method?: string;
	statusCode?: number;
	responseTime?: number;
	requestBody?: unknown;
	responseBody?: unknown;
	headers?: Record<string, unknown>;
	ipAddress?: string;
	userAgent?: string;
	userId?: string;
	error?: string;
	createdAt?: Date;
	updatedAt?: Date;
	[key: string]: unknown;
}

const EndpointCallSchema = new Schema<IEndpointCall>(
	{
		endpoint: { type: String },
		method: { type: String },
		statusCode: { type: Number },
		responseTime: { type: Number },
		requestBody: { type: Schema.Types.Mixed },
		responseBody: { type: Schema.Types.Mixed },
		headers: { type: Schema.Types.Mixed },
		ipAddress: { type: String },
		userAgent: { type: String },
		userId: { type: String },
		error: { type: String }
	},
	{
		timestamps: true,
		collection: 'endpointcalls',
		strict: false // Cho phép các trường không được định nghĩa trong schema
	}
);

// Tạo model nếu chưa tồn tại, nếu đã tồn tại thì sử dụng lại
const EndpointCall =
	mongoose.models.EndpointCall || mongoose.model<IEndpointCall>('EndpointCall', EndpointCallSchema);

export default EndpointCall;
