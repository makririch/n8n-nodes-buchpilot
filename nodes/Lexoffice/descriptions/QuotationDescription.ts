import { INodeProperties } from 'n8n-workflow';

export const quotationOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['quotation'] } },
		options: [
			{ name: 'Create', value: 'create', action: 'Create a quotation' },
			{ name: 'Get', value: 'get', action: 'Get a quotation' },
		],
		default: 'get',
	},
];

export const quotationFields: INodeProperties[] = [
	// ------ Create ------
	{
		displayName: 'Finalize',
		name: 'finalize',
		type: 'boolean',
		displayOptions: { show: { resource: ['quotation'], operation: ['create'] } },
		default: false,
		description: 'Whether to finalize the quotation immediately (status "open"). Otherwise it stays as draft.',
	},
	{
		displayName: 'Contact ID',
		name: 'contactId',
		type: 'string',
		required: true,
		displayOptions: { show: { resource: ['quotation'], operation: ['create'] } },
		default: '',
		description: 'UUID des Lexoffice-Kontakts fuer das Angebot',
	},
	{
		displayName: 'Voucher Date',
		name: 'voucherDate',
		type: 'string',
		required: true,
		displayOptions: { show: { resource: ['quotation'], operation: ['create'] } },
		default: '',
		placeholder: '2026-03-15T00:00:00.000+01:00',
		description: 'Angebotsdatum im ISO-8601-Format',
	},
	{
		displayName: 'Expiration Date',
		name: 'expirationDate',
		type: 'string',
		displayOptions: { show: { resource: ['quotation'], operation: ['create'] } },
		default: '',
		placeholder: '2026-04-15T00:00:00.000+01:00',
		description: 'Gueltigkeitsdatum des Angebots',
	},
	{
		displayName: 'Line Items',
		name: 'lineItems',
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		displayOptions: { show: { resource: ['quotation'], operation: ['create'] } },
		default: {},
		placeholder: 'Position hinzufuegen',
		options: [
			{
				name: 'items',
				displayName: 'Item',
				values: [
					{
						displayName: 'Name',
						name: 'name',
						type: 'string',
						default: '',
						required: true,
						description: 'Bezeichnung der Position',
					},
					{
						displayName: 'Quantity',
						name: 'quantity',
						type: 'number',
						default: 1,
						description: 'Menge',
					},
					{
						displayName: 'Unit Name',
						name: 'unitName',
						type: 'string',
						default: 'Stueck',
						description: 'Einheit',
					},
					{
						displayName: 'Net Price',
						name: 'netPrice',
						type: 'number',
						default: 0,
						description: 'Netto-Einzelpreis in EUR',
					},
					{
						displayName: 'Tax Rate (%)',
						name: 'taxRatePercentage',
						type: 'number',
						default: 19,
						description: 'Steuersatz in Prozent',
					},
				],
			},
		],
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Feld hinzufuegen',
		displayOptions: { show: { resource: ['quotation'], operation: ['create'] } },
		default: {},
		options: [
			{
				displayName: 'Title',
				name: 'title',
				type: 'string',
				default: '',
				description: 'Titel des Angebots',
			},
			{
				displayName: 'Introduction',
				name: 'introduction',
				type: 'string',
				default: '',
				description: 'Einleitungstext',
			},
			{
				displayName: 'Remark',
				name: 'remark',
				type: 'string',
				default: '',
				description: 'Schlusstext / Bemerkung',
			},
			{
				displayName: 'Currency',
				name: 'currency',
				type: 'string',
				default: 'EUR',
				description: 'Waehrungscode (ISO 4217)',
			},
		],
	},

	// ------ Get ------
	{
		displayName: 'Quotation ID',
		name: 'quotationId',
		type: 'string',
		required: true,
		displayOptions: { show: { resource: ['quotation'], operation: ['get'] } },
		default: '',
		description: 'UUID des Angebots',
	},
];
