import {
	IExecuteFunctions,
	IHookFunctions,
	ILoadOptionsFunctions,
	IHttpRequestOptions,
	IDataObject,
	IHttpRequestMethods,
} from 'n8n-workflow';

const BASE_URL = 'https://api.lexoffice.io/v1';

/**
 * Rate-Limiter: Lexoffice erlaubt max 2 Requests/Sekunde.
 * Einfacher Ansatz: 500ms sleep zwischen Requests.
 */
let lastRequestTime = 0;

async function rateLimitSleep(): Promise<void> {
	const now = Date.now();
	const elapsed = now - lastRequestTime;
	if (elapsed < 500) {
		await new Promise((resolve) => setTimeout(resolve, 500 - elapsed));
	}
	lastRequestTime = Date.now();
}

/**
 * Einzelner API-Request gegen Lexoffice.
 * Beinhaltet Rate-Limiting (max 2 Req/s).
 */
export async function lexofficeApiRequest(
	this: IExecuteFunctions | IHookFunctions | ILoadOptionsFunctions,
	method: IHttpRequestMethods,
	endpoint: string,
	body: IDataObject = {},
	qs: IDataObject = {},
	options: Partial<IHttpRequestOptions> = {},
): Promise<any> {
	await rateLimitSleep();

	const requestOptions: IHttpRequestOptions = {
		method,
		url: `${BASE_URL}${endpoint}`,
		json: true,
		qs,
		...options,
	};

	if (Object.keys(body).length > 0) {
		requestOptions.body = body;
	}

	return this.helpers.httpRequestWithAuthentication.call(
		this,
		'lexofficeApi',
		requestOptions,
	);
}

/**
 * Paginierter API-Request.
 * Lexoffice nutzt page (0-indexed) + size Parameter.
 */
export async function lexofficeApiRequestAllItems(
	this: IExecuteFunctions | IHookFunctions | ILoadOptionsFunctions,
	method: IHttpRequestMethods,
	endpoint: string,
	body: IDataObject = {},
	qs: IDataObject = {},
): Promise<IDataObject[]> {
	const size = 100;
	let page = 0;
	const allItems: IDataObject[] = [];

	let response: any;
	do {
		response = await lexofficeApiRequest.call(
			this,
			method,
			endpoint,
			body,
			{ ...qs, page: String(page), size: String(size) },
		);

		const items = response.content || response || [];
		if (Array.isArray(items)) {
			allItems.push(...items);
		} else {
			break;
		}

		page++;
	} while (
		response.totalPages !== undefined &&
		page < response.totalPages
	);

	return allItems;
}

/**
 * Setzt den Rate-Limiter zurueck (fuer Tests).
 */
export function resetRateLimiter(): void {
	lastRequestTime = 0;
}
