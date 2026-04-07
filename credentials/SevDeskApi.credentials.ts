import {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class SevDeskApi implements ICredentialType {
	name = 'sevDeskApi';
	displayName = 'sevDesk API';
	documentationUrl = 'https://api.sevdesk.de/';
	properties: INodeProperties[] = [
		{
			displayName: 'API Token',
			name: 'apiToken',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: '32-stelliger API-Token aus sevDesk unter Einstellungen → Benutzer → API-Token',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '={{$credentials.apiToken}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://my.sevdesk.de/api/v1',
			url: '/Contact',
			qs: { limit: '1' },
		},
	};
}
