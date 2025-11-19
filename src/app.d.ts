// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}

	var mongoose: {
		conn: import('mongoose').Mongoose | null;
		promise: Promise<import('mongoose').Mongoose> | null;
	} | undefined;
}

export {};
