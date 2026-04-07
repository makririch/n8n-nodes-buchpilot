import { INodeProperties } from 'n8n-workflow';

export const invoiceOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['invoice'] } },
		options: [
			{ name: 'Create', value: 'create', action: 'Create an invoice' },
			{ name: 'Get', value: 'get', action: 'Get an invoice' },
			{ name: 'Get PDF', value: 'getPdf', action: 'Download invoice PDF' },
			{ name: 'Update', value: 'update', action: 'Update an invoice' },
		],
		default: 'get',
	},
];

export const invoiceFields: INodeProperties[] = [
	// ------ Create ------
	{
		displayName: 'Finalize',
		name: 'finalize',
		type: 'boolean',
		displayOptions: { show: { resource: ['invoice'], operation: ['create'] } },
		default: false,
		description: 'Whether to finalize the invoice immediately (status "open"). Otherwise it stays as draft. A finalized invoice cannot be edited.',
	},
	{
		displayName: 'Contact ID',
		name: 'contactId',
		type: 'string',
		required: true,
		displayOptions: { show: { resource: ['invoice'], operation: ['create'] } },
		default: '',
		description: 'UUID des Lexoffice-Kontakts fuer die Rechnung',
	},
	{
		displayName: 'Voucher Date',
		name: 'voucherDate',
		type: 'string',
		required: true,
		displayOptions: { show: { resource: ['invoice'], operation: ['create'] } },
		default: '',
		placeholder: '2026-03-15T00:00:00.000+01:00',
		description: 'Rechnungsdatum im ISO-8601-Format',
	},
	{
		displayName: 'Line Items',
		name: 'lineItems',
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		displayOptions: { show: { resource: ['invoice'], operation: ['create'] } },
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
						description: 'Einheit (z.B. Stueck, Stunde, kg)',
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
						description: 'Steuersatz in Prozent (z.B. 19, 7, 0)',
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
		displayOptions: { show: { resource: ['invoice'], operation: ['create'] } },
		default: {},
		options: [
			{
				displayName: 'Title',
				name: 'title',
				type: 'string',
				default: '',
				description: 'Titel der Rechnung',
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
			{
				displayName: 'Due Date',
				name: 'dueDate',
				type: 'string',
				default: '',
				placeholder: '2026-04-15',
				description: 'Faelligkeitsdatum',
			},
		],
	},

	// ------ Get / Get PDF / Update ------
	{
		displayName: 'Invoice ID',
		name: 'invoiceId',
		type: 'string',
		required: true,
		displayOptions: { show: { resource: ['invoice'], operation: ['get', 'getPdf', 'update'] } },
		default: '',
		description: 'UUID der Rechnung',
	},
	{
		displayName: 'Binary Property',
		name: 'binaryProperty',
		type: 'string',
		displayOptions: { show: { resource: ['invoice'], operation: ['getPdf'] } },
		default: 'data',
		description: 'Name der binaeren Property, in der die PDF gespeichert wird',
	},

	// ------ Update ------
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Feld hinzufuegen',
		displayOptions: { show: { resource: ['invoice'], operation: ['update'] } },
		default: {},
		description: 'Nur im Draft-Status moeglich. Finalisierte Rechnungen koennen nicht bearbeitet werden.',
		options: [
			{
				displayName: 'Title',
				name: 'title',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Introduction',
				name: 'introduction',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Remark',
				name: 'remark',
				type: 'string',
				default: '',
			},
		],
	},
];
