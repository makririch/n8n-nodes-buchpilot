import type { INodeProperties } from 'n8n-workflow';

export const contactOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['contact'] } },
		options: [
			{ name: 'Create', value: 'create', action: 'Create a contact' },
			{ name: 'Delete', value: 'delete', action: 'Delete a contact' },
			{ name: 'Get', value: 'get', action: 'Get a contact' },
			{ name: 'Get Many', value: 'getMany', action: 'Get many contacts' },
			{ name: 'Update', value: 'update', action: 'Update a contact' },
		],
		default: 'getMany',
	},
];

export const contactFields: INodeProperties[] = [
	// ------ Create ------
	{
		displayName: 'Category',
		name: 'category',
		type: 'options',
		required: true,
		displayOptions: { show: { resource: ['contact'], operation: ['create'] } },
		options: [
			{ name: 'Firma', value: '2' },
			{ name: 'Person', value: '3' },
		],
		default: '3',
		description: 'Kontakt-Typ: Firma (category=2) oder Person (category=3)',
	},
	{
		displayName: 'Last Name / Company Name',
		name: 'surename',
		type: 'string',
		required: true,
		displayOptions: { show: { resource: ['contact'], operation: ['create'] } },
		default: '',
		description:
			'Nachname (Person) oder Firmenname (Firma). sevDesk-Feld: surename',
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Feld hinzufuegen',
		displayOptions: { show: { resource: ['contact'], operation: ['create'] } },
		default: {},
		options: [
			{ displayName: 'Vorname', name: 'name', type: 'string', default: '' },
			{ displayName: 'Titel', name: 'titel', type: 'string', default: '' },
			{
				displayName: 'Beschreibung',
				name: 'description',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Kundennummer',
				name: 'customerNumber',
				type: 'string',
				default: '',
			},
		],
	},
	// ------ Get / Update / Delete ------
	{
		displayName: 'Contact ID',
		name: 'contactId',
		type: 'string',
		required: true,
		displayOptions: {
			show: { resource: ['contact'], operation: ['get', 'update', 'delete'] },
		},
		default: '',
		description: 'Die ID des Kontakts',
	},
	// ------ Get Many ------
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		displayOptions: { show: { resource: ['contact'], operation: ['getMany'] } },
		typeOptions: { minValue: 1, maxValue: 1000 },
		default: 50,
		description: 'Maximale Anzahl der zurueckgegebenen Kontakte (max. 1000)',
	},
	// ------ Update ------
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Feld hinzufuegen',
		displayOptions: { show: { resource: ['contact'], operation: ['update'] } },
		default: {},
		options: [
			{
				displayName: 'Nachname/Firmenname',
				name: 'surename',
				type: 'string',
				default: '',
			},
			{ displayName: 'Vorname', name: 'name', type: 'string', default: '' },
			{
				displayName: 'Beschreibung',
				name: 'description',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Kundennummer',
				name: 'customerNumber',
				type: 'string',
				default: '',
			},
		],
	},
];
