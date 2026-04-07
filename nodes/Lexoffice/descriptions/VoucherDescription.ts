import { INodeProperties } from 'n8n-workflow';

export const voucherOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['voucher'] } },
		options: [
			{ name: 'Create', value: 'create', action: 'Create a voucher' },
			{ name: 'Get', value: 'get', action: 'Get a voucher' },
			{ name: 'Get Many', value: 'getMany', action: 'Get many vouchers' },
		],
		default: 'getMany',
	},
];

export const voucherFields: INodeProperties[] = [
	// ------ Create ------
	{
		displayName: 'Voucher Type',
		name: 'voucherType',
		type: 'options',
		required: true,
		displayOptions: { show: { resource: ['voucher'], operation: ['create'] } },
		options: [
			{ name: 'Eingangsrechnung (Kaufbeleg)', value: 'purchaseinvoice' },
			{ name: 'Ausgabenbeleg', value: 'purchasecreditnote' },
			{ name: 'Sonstige', value: 'any' },
		],
		default: 'purchaseinvoice',
		description: 'Typ des Belegs',
	},
	{
		displayName: 'Voucher Date',
		name: 'voucherDate',
		type: 'string',
		required: true,
		displayOptions: { show: { resource: ['voucher'], operation: ['create'] } },
		default: '',
		placeholder: '2026-03-15T00:00:00.000+01:00',
		description: 'Belegdatum im ISO-8601-Format',
	},
	{
		displayName: 'Total Gross Amount',
		name: 'totalGrossAmount',
		type: 'number',
		required: true,
		displayOptions: { show: { resource: ['voucher'], operation: ['create'] } },
		default: 0,
		description: 'Brutto-Gesamtbetrag des Belegs',
	},
	{
		displayName: 'Tax Rate (%)',
		name: 'taxRatePercentage',
		type: 'number',
		displayOptions: { show: { resource: ['voucher'], operation: ['create'] } },
		default: 19,
		description: 'Steuersatz in Prozent',
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Feld hinzufuegen',
		displayOptions: { show: { resource: ['voucher'], operation: ['create'] } },
		default: {},
		options: [
			{
				displayName: 'Contact ID',
				name: 'contactId',
				type: 'string',
				default: '',
				description: 'UUID des Lieferanten/Kontakts',
			},
			{
				displayName: 'Voucher Number',
				name: 'voucherNumber',
				type: 'string',
				default: '',
				description: 'Belegnummer',
			},
			{
				displayName: 'Remark',
				name: 'remark',
				type: 'string',
				default: '',
				description: 'Bemerkung zum Beleg',
			},
		],
	},

	// ------ Get ------
	{
		displayName: 'Voucher ID',
		name: 'voucherId',
		type: 'string',
		required: true,
		displayOptions: { show: { resource: ['voucher'], operation: ['get'] } },
		default: '',
		description: 'UUID des Belegs',
	},

	// ------ Get Many ------
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		displayOptions: { show: { resource: ['voucher'], operation: ['getMany'] } },
		typeOptions: { minValue: 1, maxValue: 250 },
		default: 25,
		description: 'Maximale Anzahl an Belegen',
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Filter hinzufuegen',
		displayOptions: { show: { resource: ['voucher'], operation: ['getMany'] } },
		default: {},
		options: [
			{
				displayName: 'Voucher Type',
				name: 'voucherType',
				type: 'options',
				options: [
					{ name: 'Eingangsrechnung', value: 'purchaseinvoice' },
					{ name: 'Ausgabenbeleg', value: 'purchasecreditnote' },
					{ name: 'Ausgangsrechnung', value: 'salesinvoice' },
					{ name: 'Alle', value: 'any' },
				],
				default: 'any',
			},
			{
				displayName: 'Voucher Status',
				name: 'voucherStatus',
				type: 'options',
				options: [
					{ name: 'Offen', value: 'open' },
					{ name: 'Bezahlt', value: 'paid' },
					{ name: 'Ueberfaellig', value: 'overdue' },
					{ name: 'Alle', value: 'any' },
				],
				default: 'any',
			},
		],
	},
];
