import { INodeProperties } from 'n8n-workflow';

export const contactOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['contact'] } },
		options: [
			{ name: 'Create', value: 'create', action: 'Create a contact' },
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
		displayName: 'Role',
		name: 'role',
		type: 'options',
		required: true,
		displayOptions: { show: { resource: ['contact'], operation: ['create'] } },
		options: [
			{ name: 'Kunde', value: 'customer' },
			{ name: 'Lieferant', value: 'vendor' },
			{ name: 'Kunde & Lieferant', value: 'both' },
		],
		default: 'customer',
		description: 'Rolle des Kontakts: Kunde, Lieferant oder beides',
	},
	{
		displayName: 'Contact Type',
		name: 'contactType',
		type: 'options',
		required: true,
		displayOptions: { show: { resource: ['contact'], operation: ['create'] } },
		options: [
			{ name: 'Firma', value: 'company' },
			{ name: 'Person', value: 'person' },
		],
		default: 'company',
		description: 'Kontakt-Typ: Firma oder Person',
	},
	{
		displayName: 'Company Name',
		name: 'companyName',
		type: 'string',
		required: true,
		displayOptions: {
			show: { resource: ['contact'], operation: ['create'], contactType: ['company'] },
		},
		default: '',
		description: 'Name der Firma',
	},
	{
		displayName: 'Last Name',
		name: 'lastName',
		type: 'string',
		required: true,
		displayOptions: {
			show: { resource: ['contact'], operation: ['create'], contactType: ['person'] },
		},
		default: '',
		description: 'Nachname der Person',
	},
	{
		displayName: 'First Name',
		name: 'firstName',
		type: 'string',
		displayOptions: {
			show: { resource: ['contact'], operation: ['create'], contactType: ['person'] },
		},
		default: '',
		description: 'Vorname der Person',
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Feld hinzufuegen',
		displayOptions: { show: { resource: ['contact'], operation: ['create'] } },
		default: {},
		options: [
			{
				displayName: 'Note',
				name: 'note',
				type: 'string',
				default: '',
				description: 'Notiz zum Kontakt',
			},
			{
				displayName: 'Email',
				name: 'email',
				type: 'string',
				default: '',
				placeholder: 'name@example.com',
				description: 'E-Mail-Adresse',
			},
			{
				displayName: 'Phone',
				name: 'phone',
				type: 'string',
				default: '',
				description: 'Telefonnummer',
			},
		],
	},

	// ------ Get ------
	{
		displayName: 'Contact ID',
		name: 'contactId',
		type: 'string',
		required: true,
		displayOptions: { show: { resource: ['contact'], operation: ['get', 'update'] } },
		default: '',
		description: 'UUID des Kontakts',
	},

	// ------ Get Many ------
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		displayOptions: { show: { resource: ['contact'], operation: ['getMany'] } },
		typeOptions: { minValue: 1, maxValue: 250 },
		default: 25,
		description: 'Maximale Anzahl an Kontakten',
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Filter hinzufuegen',
		displayOptions: { show: { resource: ['contact'], operation: ['getMany'] } },
		default: {},
		options: [
			{
				displayName: 'Email',
				name: 'email',
				type: 'string',
				default: '',
				description: 'Kontakte mit dieser E-Mail filtern',
			},
			{
				displayName: 'Name',
				name: 'name',
				type: 'string',
				default: '',
				description: 'Kontakte mit diesem Namen filtern',
			},
			{
				displayName: 'Customer',
				name: 'customer',
				type: 'boolean',
				default: false,
				description: 'Whether to only return customers',
			},
			{
				displayName: 'Vendor',
				name: 'vendor',
				type: 'boolean',
				default: false,
				description: 'Whether to only return vendors',
			},
		],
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
				displayName: 'Company Name',
				name: 'companyName',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Note',
				name: 'note',
				type: 'string',
				default: '',
			},
		],
	},
];
