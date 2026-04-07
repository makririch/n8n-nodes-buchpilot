import type { INodeProperties } from 'n8n-workflow';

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
	// ====== Create ======
	{
		displayName: 'Voucher Type',
		name: 'voucherType',
		type: 'options',
		required: true,
		displayOptions: { show: { resource: ['voucher'], operation: ['create'] } },
		options: [
			{
				name: 'Eingangsbeleg (Ausgabe)',
				value: 'VOU',
				description: 'Eingangsrechnung / Ausgabe',
			},
			{
				name: 'Ausgangsbeleg (Einnahme)',
				value: 'RV',
				description: 'Ausgangsbeleg / Einnahme',
			},
		],
		default: 'VOU',
		description: 'Belegart: Eingangsbeleg (VOU) oder Ausgangsbeleg (RV)',
	},
	{
		displayName: 'Voucher Date',
		name: 'voucherDate',
		type: 'string',
		required: true,
		displayOptions: { show: { resource: ['voucher'], operation: ['create'] } },
		default: '',
		description: 'Belegdatum im Format YYYY-MM-DD',
	},
	{
		displayName: 'Supplier Name',
		name: 'supplierName',
		type: 'string',
		required: true,
		displayOptions: { show: { resource: ['voucher'], operation: ['create'] } },
		default: '',
		description:
			'Name des Lieferanten (wird als supplierName an die API uebergeben)',
	},
	{
		displayName: 'Description',
		name: 'description',
		type: 'string',
		displayOptions: { show: { resource: ['voucher'], operation: ['create'] } },
		default: '',
		description: 'Beschreibung des Belegs',
	},
	{
		displayName: 'Tax Rule',
		name: 'taxRule',
		type: 'options',
		required: true,
		displayOptions: { show: { resource: ['voucher'], operation: ['create'] } },
		options: [
			{
				name: 'Regelbesteuerung (19% / 7%)',
				value: 1,
				description: 'Standard-Besteuerung',
			},
			{
				name: 'Kleinunternehmer §19 UStG',
				value: 11,
				description: 'Keine Vorsteuer',
			},
			{
				name: 'Drittland / Schweiz',
				value: 17,
				description: 'Import aus Drittland',
			},
		],
		default: 1,
		description: 'Steuerregel fuer den Beleg',
	},
	{
		displayName: 'Voucher Positions',
		name: 'voucherPositions',
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		displayOptions: { show: { resource: ['voucher'], operation: ['create'] } },
		default: {},
		placeholder: 'Position hinzufuegen',
		options: [
			{
				name: 'position',
				displayName: 'Position',
				values: [
					{
						displayName: 'Account (Datev)',
						name: 'accountDatev',
						type: 'number',
						default: 4400,
						description:
							'DATEV-Kontonummer (z.B. 4400 = Erloese, 6300 = Sonstige Aufwendungen)',
					},
					{
						displayName: 'Net Amount',
						name: 'net',
						type: 'number',
						default: 0,
						typeOptions: { numberPrecision: 2 },
						required: true,
						description: 'Nettobetrag in EUR',
					},
					{
						displayName: 'Tax Rate (%)',
						name: 'taxRate',
						type: 'number',
						default: 19,
						description: 'Steuersatz in Prozent',
					},
				],
			},
		],
		description: 'Belegpositionen',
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
				displayName: 'Pay Date',
				name: 'payDate',
				type: 'string',
				default: '',
				description: 'Zahlungsdatum im Format YYYY-MM-DD',
			},
			{
				displayName: 'Paid Amount',
				name: 'paidAmount',
				type: 'number',
				default: 0,
				typeOptions: { numberPrecision: 2 },
				description: 'Bereits bezahlter Betrag',
			},
		],
	},
	// ====== Get ======
	{
		displayName: 'Voucher ID',
		name: 'voucherId',
		type: 'string',
		required: true,
		displayOptions: {
			show: { resource: ['voucher'], operation: ['get'] },
		},
		default: '',
		description: 'Die ID des Belegs',
	},
	// ====== Get Many ======
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		displayOptions: { show: { resource: ['voucher'], operation: ['getMany'] } },
		typeOptions: { minValue: 1, maxValue: 1000 },
		default: 50,
		description: 'Maximale Anzahl der zurueckgegebenen Belege (max. 1000)',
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
				default: '',
				options: [
					{ name: 'Alle', value: '' },
					{ name: 'Eingangsbeleg', value: 'VOU' },
					{ name: 'Ausgangsbeleg', value: 'RV' },
				],
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				default: '',
				options: [
					{ name: 'Alle', value: '' },
					{ name: 'Entwurf (50)', value: '50' },
					{ name: 'Offen (100)', value: '100' },
					{ name: 'Bezahlt (1000)', value: '1000' },
				],
			},
		],
	},
];
