import {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	IDataObject,
	NodeConnectionTypes,
} from 'n8n-workflow';
import { lexofficeApiRequest } from './GenericFunctions';
import { contactOperations, contactFields } from './descriptions/ContactDescription';
import { invoiceOperations, invoiceFields } from './descriptions/InvoiceDescription';
import { voucherOperations, voucherFields } from './descriptions/VoucherDescription';
import { quotationOperations, quotationFields } from './descriptions/QuotationDescription';

export class Lexoffice implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Lexoffice',
		name: 'lexoffice',
		icon: 'file:lexoffice.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Lexoffice Buchhaltung — Kontakte, Rechnungen, Belege, Angebote',
		defaults: { name: 'Lexoffice' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{ name: 'lexofficeApi', required: true },
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Contact', value: 'contact' },
					{ name: 'Invoice', value: 'invoice' },
					{ name: 'Quotation', value: 'quotation' },
					{ name: 'Voucher', value: 'voucher' },
				],
				default: 'contact',
			},
			...contactOperations,
			...contactFields,
			...invoiceOperations,
			...invoiceFields,
			...voucherOperations,
			...voucherFields,
			...quotationOperations,
			...quotationFields,
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const resource = this.getNodeParameter('resource', 0) as string;
		const operation = this.getNodeParameter('operation', 0) as string;

		for (let i = 0; i < items.length; i++) {
			try {
				let responseData: any;

				// ===================== CONTACT =====================
				if (resource === 'contact') {
					if (operation === 'create') {
						const role = this.getNodeParameter('role', i) as string;
						const contactType = this.getNodeParameter('contactType', i) as string;
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;

						const roles: IDataObject = {};
						if (role === 'customer' || role === 'both') {
							roles.customer = {};
						}
						if (role === 'vendor' || role === 'both') {
							roles.vendor = {};
						}

						const body: IDataObject = {
							version: 0,
							roles,
						};

						if (contactType === 'company') {
							const companyName = this.getNodeParameter('companyName', i) as string;
							body.company = {
								name: companyName,
								...(additionalFields.email
									? { contactPersons: [{ emailAddress: additionalFields.email }] }
									: {}),
							};
						} else {
							const lastName = this.getNodeParameter('lastName', i) as string;
							const firstName = this.getNodeParameter('firstName', i, '') as string;
							body.person = {
								lastName,
								...(firstName ? { firstName } : {}),
							};
						}

						if (additionalFields.note) {
							body.note = additionalFields.note;
						}

						responseData = await lexofficeApiRequest.call(this, 'POST', '/contacts', body);
					}

					if (operation === 'get') {
						const contactId = this.getNodeParameter('contactId', i) as string;
						responseData = await lexofficeApiRequest.call(this, 'GET', `/contacts/${contactId}`);
					}

					if (operation === 'getMany') {
						const limit = this.getNodeParameter('limit', i) as number;
						const filters = this.getNodeParameter('filters', i, {}) as IDataObject;
						const qs: IDataObject = { size: String(limit) };

						if (filters.email) qs.email = filters.email;
						if (filters.name) qs.name = filters.name;
						if (filters.customer) qs.customer = 'true';
						if (filters.vendor) qs.vendor = 'true';

						const response = await lexofficeApiRequest.call(this, 'GET', '/contacts', {}, qs);
						responseData = response.content || response;
					}

					if (operation === 'update') {
						const contactId = this.getNodeParameter('contactId', i) as string;
						const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;

						// Lexoffice requires the full object for PUT, so first GET the contact
						const existing = await lexofficeApiRequest.call(this, 'GET', `/contacts/${contactId}`);
						const body = { ...existing, ...updateFields };
						// Remove read-only fields
						delete body.id;
						delete body.resourceUri;

						if (updateFields.companyName && body.company) {
							body.company.name = updateFields.companyName;
							delete body.companyName;
						}

						responseData = await lexofficeApiRequest.call(this, 'PUT', `/contacts/${contactId}`, body);
					}
				}

				// ===================== INVOICE =====================
				if (resource === 'invoice') {
					if (operation === 'create') {
						const finalize = this.getNodeParameter('finalize', i) as boolean;
						const contactId = this.getNodeParameter('contactId', i) as string;
						const voucherDate = this.getNodeParameter('voucherDate', i) as string;
						const lineItemsData = this.getNodeParameter('lineItems', i, {}) as IDataObject;
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;

						const lineItems: IDataObject[] = [];
						if (lineItemsData.items && Array.isArray(lineItemsData.items)) {
							for (const item of lineItemsData.items as IDataObject[]) {
								lineItems.push({
									type: 'custom',
									name: item.name,
									quantity: item.quantity || 1,
									unitName: item.unitName || 'Stueck',
									unitPrice: {
										currency: additionalFields.currency || 'EUR',
										netAmount: item.netPrice || 0,
										taxRatePercentage: item.taxRatePercentage || 19,
									},
								});
							}
						}

						const body: IDataObject = {
							voucherDate,
							address: { contactId },
							lineItems,
							totalPrice: { currency: additionalFields.currency || 'EUR' },
							taxConditions: { taxType: 'net' },
						};

						if (additionalFields.title) body.title = additionalFields.title;
						if (additionalFields.introduction) body.introduction = additionalFields.introduction;
						if (additionalFields.remark) body.remark = additionalFields.remark;

						const qs: IDataObject = {};
						if (finalize) {
							qs.finalize = 'true';
						}

						responseData = await lexofficeApiRequest.call(this, 'POST', '/invoices', body, qs);
					}

					if (operation === 'get') {
						const invoiceId = this.getNodeParameter('invoiceId', i) as string;
						responseData = await lexofficeApiRequest.call(this, 'GET', `/invoices/${invoiceId}`);
					}

					if (operation === 'getPdf') {
						const invoiceId = this.getNodeParameter('invoiceId', i) as string;
						const binaryProperty = this.getNodeParameter('binaryProperty', i) as string;

						// First get the document file ID
						const docResponse = await lexofficeApiRequest.call(
							this, 'GET', `/invoices/${invoiceId}/document`,
						);
						const documentFileId = docResponse.documentFileId;

						// Download the file
						const fileResponse = await lexofficeApiRequest.call(
							this, 'GET', `/files/${documentFileId}`, {}, {},
							{
								encoding: 'arraybuffer',
								returnFullResponse: true,
								json: false,
							},
						);

						const binaryData = await this.helpers.prepareBinaryData(
							Buffer.from(fileResponse.body as Buffer),
							`invoice-${invoiceId}.pdf`,
							'application/pdf',
						);

						responseData = {
							json: { invoiceId, documentFileId },
							binary: { [binaryProperty]: binaryData },
						};

						const executionData = this.helpers.constructExecutionMetaData(
							[responseData as INodeExecutionData],
							{ itemData: { item: i } },
						);
						returnData.push(...executionData);
						continue;
					}

					if (operation === 'update') {
						const invoiceId = this.getNodeParameter('invoiceId', i) as string;
						const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;

						// GET existing, merge, PUT back
						const existing = await lexofficeApiRequest.call(this, 'GET', `/invoices/${invoiceId}`);
						const body = { ...existing, ...updateFields };
						delete body.id;
						delete body.resourceUri;
						delete body.organizationId;

						responseData = await lexofficeApiRequest.call(this, 'PUT', `/invoices/${invoiceId}`, body);
					}
				}

				// ===================== VOUCHER =====================
				if (resource === 'voucher') {
					if (operation === 'create') {
						const voucherType = this.getNodeParameter('voucherType', i) as string;
						const voucherDate = this.getNodeParameter('voucherDate', i) as string;
						const totalGrossAmount = this.getNodeParameter('totalGrossAmount', i) as number;
						const taxRatePercentage = this.getNodeParameter('taxRatePercentage', i) as number;
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;

						const body: IDataObject = {
							type: 'voucher',
							voucherType,
							voucherDate,
							totalGrossAmount,
							totalTaxAmount: totalGrossAmount - (totalGrossAmount / (1 + taxRatePercentage / 100)),
							taxType: 'gross',
							voucherItems: [
								{
									amount: totalGrossAmount,
									taxAmount: totalGrossAmount - (totalGrossAmount / (1 + taxRatePercentage / 100)),
									taxRatePercent: taxRatePercentage,
									categoryId: '8f8664a8-fd86-11e1-a21f-0800200c9a66',
								},
							],
						};

						if (additionalFields.contactId) {
							body.contactId = additionalFields.contactId;
						}
						if (additionalFields.voucherNumber) {
							body.voucherNumber = additionalFields.voucherNumber;
						}
						if (additionalFields.remark) {
							body.remark = additionalFields.remark;
						}

						responseData = await lexofficeApiRequest.call(this, 'POST', '/vouchers', body);
					}

					if (operation === 'get') {
						const voucherId = this.getNodeParameter('voucherId', i) as string;
						responseData = await lexofficeApiRequest.call(this, 'GET', `/vouchers/${voucherId}`);
					}

					if (operation === 'getMany') {
						const limit = this.getNodeParameter('limit', i) as number;
						const filters = this.getNodeParameter('filters', i, {}) as IDataObject;
						const qs: IDataObject = { size: String(limit) };

						if (filters.voucherType && filters.voucherType !== 'any') {
							qs.voucherType = filters.voucherType;
						}
						if (filters.voucherStatus && filters.voucherStatus !== 'any') {
							qs.voucherStatus = filters.voucherStatus;
						}

						const response = await lexofficeApiRequest.call(this, 'GET', '/voucherlist', {}, qs);
						responseData = response.content || response;
					}
				}

				// ===================== QUOTATION =====================
				if (resource === 'quotation') {
					if (operation === 'create') {
						const finalize = this.getNodeParameter('finalize', i) as boolean;
						const contactId = this.getNodeParameter('contactId', i) as string;
						const voucherDate = this.getNodeParameter('voucherDate', i) as string;
						const expirationDate = this.getNodeParameter('expirationDate', i, '') as string;
						const lineItemsData = this.getNodeParameter('lineItems', i, {}) as IDataObject;
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;

						const lineItems: IDataObject[] = [];
						if (lineItemsData.items && Array.isArray(lineItemsData.items)) {
							for (const item of lineItemsData.items as IDataObject[]) {
								lineItems.push({
									type: 'custom',
									name: item.name,
									quantity: item.quantity || 1,
									unitName: item.unitName || 'Stueck',
									unitPrice: {
										currency: additionalFields.currency || 'EUR',
										netAmount: item.netPrice || 0,
										taxRatePercentage: item.taxRatePercentage || 19,
									},
								});
							}
						}

						const body: IDataObject = {
							voucherDate,
							address: { contactId },
							lineItems,
							totalPrice: { currency: additionalFields.currency || 'EUR' },
							taxConditions: { taxType: 'net' },
						};

						if (expirationDate) body.expirationDate = expirationDate;
						if (additionalFields.title) body.title = additionalFields.title;
						if (additionalFields.introduction) body.introduction = additionalFields.introduction;
						if (additionalFields.remark) body.remark = additionalFields.remark;

						const qs: IDataObject = {};
						if (finalize) {
							qs.finalize = 'true';
						}

						responseData = await lexofficeApiRequest.call(this, 'POST', '/quotations', body, qs);
					}

					if (operation === 'get') {
						const quotationId = this.getNodeParameter('quotationId', i) as string;
						responseData = await lexofficeApiRequest.call(this, 'GET', `/quotations/${quotationId}`);
					}
				}

				// Build output
				if (responseData !== undefined) {
					const executionData = this.helpers.constructExecutionMetaData(
						this.helpers.returnJsonArray(responseData as IDataObject),
						{ itemData: { item: i } },
					);
					returnData.push(...executionData);
				}
			} catch (error) {
				if (this.continueOnFail()) {
					const executionData = this.helpers.constructExecutionMetaData(
						this.helpers.returnJsonArray({ error: (error as Error).message }),
						{ itemData: { item: i } },
					);
					returnData.push(...executionData);
					continue;
				}
				throw error;
			}
		}

		return [returnData];
	}
}
