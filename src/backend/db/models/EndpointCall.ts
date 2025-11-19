import mongoose, { Schema, Document } from 'mongoose';

export interface IEndpointCall extends Document {
	messageId?: string;
	clientName?: string;
	endpointUrl?: string;
	method?: string;
	status?: string;
	responseBody?: unknown;
	error?: unknown;
	duration?: number;
	retryCount?: number;
	rawData?: unknown;
	createdAt?: Date;
	updatedAt?: Date;
	[key: string]: unknown;
}

const EndpointCallSchema = new Schema<IEndpointCall>(
	{
		messageId: { type: String },
		clientName: { type: String },
		endpointUrl: { type: String },
		method: { type: String },
		status: { type: String },
		responseBody: { type: Schema.Types.Mixed },
		error: { type: Schema.Types.Mixed },
		duration: { type: Number },
		retryCount: { type: Number },
		rawData: { type: Schema.Types.Mixed }
	},
	{
		timestamps: true,
		collection: 'endpointcalls',
		strict: false
	}
);

const EndpointCall =
	mongoose.models.EndpointCall || mongoose.model<IEndpointCall>('EndpointCall', EndpointCallSchema);

export default EndpointCall;
