import type { INodeProperties } from 'n8n-workflow';

export const invoiceOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['invoice'] } },
		options: [
			{ name: 'Create', value: 'create', action: 'Create an invoice' },
			{ name: 'Delete', value: 'delete', action: 'Delete an invoice' },
			{ name: 'Get', value: 'get', action: 'Get an invoice' },
			{ name: 'Get Many', value: 'getMany', action: 'Get many invoices' },
			{ name: 'Update', value: 'update', action: 'Update an invoice' },
		],
		default: 'getMany',
	},
];

export const invoiceFields: INodeProperties[] = [
	// ====== Create ======
	{
		displayName: 'Contact ID',
		name: 'contactId',
		type: 'string',
		required: true,
		displayOptions: { show: { resource: ['invoice'], operation: ['create'] } },
		default: '',
		description: 'Die ID des Kontakts, fuer den die Rechnung erstellt wird',
	},
	{
		displayName: 'Invoice Date',
		name: 'invoiceDate',
		type: 'string',
		required: true,
		displayOptions: { show: { resource: ['invoice'], operation: ['create'] } },
		default: '',
		description: 'Rechnungsdatum im Format YYYY-MM-DD (z.B. 2026-03-15)',
	},
	{
		displayName: 'Tax Rule',
		name: 'taxRule',
		type: 'options',
		required: true,
		displayOptions: { show: { resource: ['invoice'], operation: ['create'] } },
		options: [
			{
				name: 'Regelbesteuerung (19% / 7%)',
				value: 1,
				description: 'Standard-Besteuerung fuer deutsche Unternehmen',
			},
			{
				name: 'Kleinunternehmer §19 UStG',
				value: 11,
				description: 'Keine USt-Ausweisung (Umsatz < 22.000 EUR/Jahr)',
			},
			{
				name: 'Drittland / Schweiz',
				value: 17,
				description: 'Lieferungen und Leistungen ins Drittland (nicht EU)',
			},
		],
		default: 1,
		description: 'Steuerregel fuer die Rechnung (DACH-spezifisch)',
	},
	{
		displayName: 'Is E-Invoice',
		name: 'isEInvoice',
		type: 'boolean',
		displayOptions: { show: { resource: ['invoice'], operation: ['create'] } },
		default: false,
		description:
			'Whether to create an e-invoice (XRechnung/ZUGFeRD). Pflicht fuer B2B seit 01.01.2025.',
	},
	{
		displayName: 'Invoice Positions',
		name: 'invoicePositions',
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		displayOptions: { show: { resource: ['invoice'], operation: ['create'] } },
		default: {},
		placeholder: 'Position hinzufuegen',
		options: [
			{
				name: 'position',
				displayName: 'Position',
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
						typeOptions: { minValue: 0.01 },
						description: 'Menge',
					},
					{
						displayName: 'Unit Price (Net)',
						name: 'price',
						type: 'number',
						default: 0,
						typeOptions: { numberPrecision: 2 },
						description: 'Einzelpreis netto in EUR',
					},
					{
						displayName: 'Tax Rate (%)',
						name: 'taxRate',
						type: 'number',
						default: 19,
						description:
							'Steuersatz in Prozent (z.B. 19 oder 7). Bei Kleinunternehmer §19 auf 0 setzen.',
					},
					{
						displayName: 'Unity',
						name: 'unity',
						type: 'options',
						default: '1',
						options: [
							{ name: 'Stueck', value: '1' },
							{ name: 'Stunde', value: '9' },
							{ name: 'Pauschal', value: '7' },
							{ name: 'Tag', value: '10' },
							{ name: 'Monat', value: '11' },
							{ name: 'Kilometer', value: '12' },
						],
						description: 'Einheit der Position',
					},
				],
			},
		],
		description: 'Rechnungspositionen',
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
				displayName: 'Header',
				name: 'header',
				type: 'string',
				default: 'Rechnung',
				description: 'Ueberschrift der Rechnung',
			},
			{
				displayName: 'Head Text',
				name: 'headText',
				type: 'string',
				default: '',
				description: 'Einleitungstext vor den Positionen',
			},
			{
				displayName: 'Foot Text',
				name: 'footText',
				type: 'string',
				default: '',
				description: 'Text nach den Positionen',
			},
			{
				displayName: 'Delivery Date',
				name: 'deliveryDate',
				type: 'string',
				default: '',
				description: 'Lieferdatum im Format YYYY-MM-DD',
			},
			{
				displayName: 'Small Settlement',
				name: 'smallSettlement',
				type: 'boolean',
				default: false,
				description:
					'Whether this is a Kleinunternehmer invoice (kein USt-Ausweis)',
			},
			{
				displayName: 'Discount',
				name: 'discount',
				type: 'number',
				default: 0,
				description: 'Rabatt in Prozent',
			},
			{
				displayName: 'Time to Pay (Days)',
				name: 'timeToPay',
				type: 'number',
				default: 14,
				description: 'Zahlungsziel in Tagen',
			},
		],
	},
	// ====== Get / Update / Delete ======
	{
		displayName: 'Invoice ID',
		name: 'invoiceId',
		type: 'string',
		required: true,
		displayOptions: {
			show: { resource: ['invoice'], operation: ['get', 'update', 'delete'] },
		},
		default: '',
		description: 'Die ID der Rechnung',
	},
	// ====== Get Many ======
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		displayOptions: { show: { resource: ['invoice'], operation: ['getMany'] } },
		typeOptions: { minValue: 1, maxValue: 1000 },
		default: 50,
		description: 'Maximale Anzahl der zurueckgegebenen Rechnungen (max. 1000)',
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Filter hinzufuegen',
		displayOptions: { show: { resource: ['invoice'], operation: ['getMany'] } },
		default: {},
		options: [
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				default: '',
				options: [
					{ name: 'Alle', value: '' },
					{ name: 'Entwurf (100)', value: '100' },
					{ name: 'Offen (200)', value: '200' },
					{ name: 'Bezahlt (1000)', value: '1000' },
				],
				description: 'Nach Rechnungsstatus filtern',
			},
			{
				displayName: 'Contact ID',
				name: 'contact[id]',
				type: 'string',
				default: '',
				description: 'Nach Kontakt-ID filtern',
			},
		],
	},
	// ====== Update ======
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Feld hinzufuegen',
		displayOptions: { show: { resource: ['invoice'], operation: ['update'] } },
		default: {},
		options: [
			{
				displayName: 'Header',
				name: 'header',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Head Text',
				name: 'headText',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Foot Text',
				name: 'footText',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Time to Pay (Days)',
				name: 'timeToPay',
				type: 'number',
				default: 14,
			},
		],
	},
	// ====== Delete — GoBD Warning ======
	{
		displayName:
			'Achtung: Loeschen von Rechnungen kann GoBD-Konformitaet verletzen. Nutzen Sie Stornierung statt Loeschung.',
		name: 'gobdWarning',
		type: 'notice',
		displayOptions: { show: { resource: ['invoice'], operation: ['delete'] } },
		default: '',
	},
];
