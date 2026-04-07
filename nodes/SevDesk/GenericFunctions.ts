import type {
	IExecuteFunctions,
	IHookFunctions,
	ILoadOptionsFunctions,
	IPollFunctions,
	IHttpRequestOptions,
	IDataObject,
} from 'n8n-workflow';

const BASE_URL = 'https://my.sevdesk.de/api/v1';

export async function sevdeskApiRequest(
	this: IExecuteFunctions | IHookFunctions | ILoadOptionsFunctions | IPollFunctions,
	method: 'GET' | 'POST' | 'PUT' | 'DELETE',
	endpoint: string,
	body: IDataObject = {},
	qs: IDataObject = {},
): Promise<any> {
	const options: IHttpRequestOptions = {
		method,
		url: `${BASE_URL}${endpoint}`,
		json: true,
		qs,
	};

	if (Object.keys(body).length > 0) {
		options.body = body;
	}

	return this.helpers.httpRequestWithAuthentication.call(this, 'sevDeskApi', options);
}

export async function sevdeskApiRequestAllItems(
	this: IExecuteFunctions | IHookFunctions | ILoadOptionsFunctions | IPollFunctions,
	method: 'GET' | 'POST' | 'PUT' | 'DELETE',
	endpoint: string,
	body: IDataObject = {},
	qs: IDataObject = {},
): Promise<IDataObject[]> {
	const limit = 100;
	let offset = 0;
	const allItems: IDataObject[] = [];

	let response: any;
	do {
		response = await sevdeskApiRequest.call(this, method, endpoint, body, {
			...qs,
			limit: String(limit),
			offset: String(offset),
		});
		const items = response.objects || [];
		allItems.push(...items);
		offset += limit;
	} while (response.objects && response.objects.length === limit);

	return allItems;
}
