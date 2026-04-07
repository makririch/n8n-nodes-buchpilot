import { SevDeskApi } from '../../credentials/SevDeskApi.credentials';

describe('SevDeskApi Credentials', () => {
	const cred = new SevDeskApi();

	it('should have correct name', () => {
		expect(cred.name).toBe('sevDeskApi');
	});

	it('should have displayName', () => {
		expect(cred.displayName).toBe('sevDesk API');
	});

	it('should have apiToken property with password flag', () => {
		const tokenProp = cred.properties.find((p) => p.name === 'apiToken');
		expect(tokenProp).toBeDefined();
		expect(tokenProp!.type).toBe('string');
		expect(tokenProp!.typeOptions?.password).toBe(true);
	});

	it('should authenticate via Authorization header without Bearer', () => {
		expect(cred.authenticate).toEqual({
			type: 'generic',
			properties: {
				headers: {
					Authorization: '={{$credentials.apiToken}}',
				},
			},
		});
	});

	it('should test against Contact endpoint', () => {
		expect(cred.test?.request?.baseURL).toBe('https://my.sevdesk.de/api/v1');
		expect(cred.test?.request?.url).toBe('/Contact');
	});
});
