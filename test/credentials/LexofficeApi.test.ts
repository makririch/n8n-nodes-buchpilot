import { LexofficeApi } from '../../credentials/LexofficeApi.credentials';

describe('LexofficeApi Credentials', () => {
	const cred = new LexofficeApi();

	it('should have correct name', () => {
		expect(cred.name).toBe('lexofficeApi');
	});

	it('should have apiKey property with password flag', () => {
		const keyProp = cred.properties.find((p) => p.name === 'apiKey');
		expect(keyProp).toBeDefined();
		expect(keyProp!.type).toBe('string');
		expect(keyProp!.typeOptions?.password).toBe(true);
	});

	it('should authenticate via Bearer token', () => {
		expect(cred.authenticate).toEqual({
			type: 'generic',
			properties: {
				headers: {
					Authorization: '=Bearer {{$credentials.apiKey}}',
					Accept: 'application/json',
				},
			},
		});
	});

	it('should test against profile endpoint', () => {
		expect(cred.test?.request?.baseURL).toBe('https://api.lexoffice.io/v1');
		expect(cred.test?.request?.url).toBe('/profile');
	});
});
