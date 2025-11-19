import connectDB from '$backend/db/connect';
import EndpointCall, { type IEndpointCall } from '$backend/db/models/EndpointCall';

export interface EndpointCallsResult {
	endpointCalls: IEndpointCall[];
	pagination: {
		page: number;
		limit: number;
		total: number;
		totalPages: number;
		hasNextPage: boolean;
		hasPrevPage: boolean;
	};
}

export async function getEndpointCalls(page: number, limit: number): Promise<EndpointCallsResult> {
	await connectDB();

	const safePage = Math.max(1, page);
	const safeLimit = Math.max(1, Math.min(100, limit));
	const skip = (safePage - 1) * safeLimit;

	const total = await EndpointCall.countDocuments({});
	const totalPages = Math.ceil(total / safeLimit);

	const endpointCalls = await EndpointCall.find({})
		.sort({ createdAt: -1 })
		.skip(skip)
		.limit(safeLimit)
		.lean();

	return {
		endpointCalls: JSON.parse(JSON.stringify(endpointCalls)) as IEndpointCall[],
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


