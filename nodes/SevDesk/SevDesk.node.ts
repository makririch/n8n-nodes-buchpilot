import {
	type IExecuteFunctions,
	type INodeExecutionData,
	type INodeType,
	type INodeTypeDescription,
	type IDataObject,
	NodeConnectionTypes,
} from 'n8n-workflow';
import { sevdeskApiRequest } from './GenericFunctions';
import { contactOperations, contactFields } from './descriptions/ContactDescription';
import { invoiceOperations, invoiceFields } from './descriptions/InvoiceDescription';
import { voucherOperations, voucherFields } from './descriptions/VoucherDescription';

export class SevDesk implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'sevDesk',
		name: 'sevDesk',
		icon: 'file:sevdesk.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'sevDesk Buchhaltung — Kontakte, Rechnungen, Belege',
		defaults: { name: 'sevDesk' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'sevDeskApi', required: true }],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Contact', value: 'contact' },
					{ name: 'Invoice', value: 'invoice' },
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

				// ==================== CONTACT ====================
				if (resource === 'contact') {
					if (operation === 'create') {
						const category = this.getNodeParameter('category', i) as string;
						const surename = this.getNodeParameter('surename', i) as string;
						const additionalFields = this.getNodeParameter(
							'additionalFields',
							i,
						) as IDataObject;
						const body: IDataObject = {
							category: { id: Number(category), objectName: 'Category' },
							surename,
							...additionalFields,
						};
						responseData = await sevdeskApiRequest.call(
							this,
							'POST',
							'/Contact',
							body,
						);
						responseData = responseData.objects;
					}

					if (operation === 'get') {
						const id = this.getNodeParameter('contactId', i) as string;
						responseData = await sevdeskApiRequest.call(
							this,
							'GET',
							`/Contact/${id}`,
						);
						responseData = responseData.objects;
					}

					if (operation === 'getMany') {
						const limit = this.getNodeParameter('limit', i) as number;
						responseData = await sevdeskApiRequest.call(
							this,
							'GET',
							'/Contact',
							{},
							{ limit: String(limit) },
						);
						responseData = responseData.objects;
					}

					if (operation === 'update') {
						const id = this.getNodeParameter('contactId', i) as string;
						const updateFields = this.getNodeParameter(
							'updateFields',
							i,
						) as IDataObject;
						responseData = await sevdeskApiRequest.call(
							this,
							'PUT',
							`/Contact/${id}`,
							updateFields,
						);
						responseData = responseData.objects;
					}

					if (operation === 'delete') {
						const id = this.getNodeParameter('contactId', i) as string;
						await sevdeskApiRequest.call(this, 'DELETE', `/Contact/${id}`);
						responseData = { success: true, id };
					}
				}

				// ==================== INVOICE ====================
				if (resource === 'invoice') {
					if (operation === 'create') {
						const contactId = this.getNodeParameter('contactId', i) as string;
						const invoiceDate = this.getNodeParameter(
							'invoiceDate',
							i,
						) as string;
						const taxRule = this.getNodeParameter('taxRule', i) as number;
						const isEInvoice = this.getNodeParameter(
							'isEInvoice',
							i,
						) as boolean;
						const positionsData = this.getNodeParameter(
							'invoicePositions',
							i,
						) as IDataObject;
						const additionalFields = this.getNodeParameter(
							'additionalFields',
							i,
						) as IDataObject;

						// Build invoice positions for Factory endpoint
						const positions = ((positionsData.position as IDataObject[]) || []).map(
							(pos: IDataObject, index: number) => ({
								objectName: 'InvoicePos',
								mapAll: true,
								name: pos.name,
								quantity: pos.quantity || 1,
								price: pos.price || 0,
								taxRate: pos.taxRate ?? 19,
								unity: {
									id: Number(pos.unity) || 1,
									objectName: 'Unity',
								},
								positionNumber: index,
							}),
						);

						// Factory endpoint body structure
						const body: IDataObject = {
							invoice: {
								objectName: 'Invoice',
								contact: {
									id: Number(contactId),
									objectName: 'Contact',
								},
								invoiceDate,
								header: (additionalFields.header as string) || 'Rechnung',
								headText: (additionalFields.headText as string) || '',
								footText: (additionalFields.footText as string) || '',
								timeToPay: (additionalFields.timeToPay as number) || 14,
								discount: (additionalFields.discount as number) || 0,
								deliveryDate:
									(additionalFields.deliveryDate as string) || invoiceDate,
								smallSettlement:
									(additionalFields.smallSettlement as boolean) || false,
								taxRule: { id: taxRule, objectName: 'TaxRule' },
								taxType: 'default',
								invoiceType: 'RE',
								currency: 'EUR',
								mapAll: true,
								isEInvoice,
								status: 100,
							},
							invoicePosSave: positions.length > 0 ? positions : undefined,
						};

						responseData = await sevdeskApiRequest.call(
							this,
							'POST',
							'/Invoice/Factory/saveInvoice',
							body,
						);
						responseData = responseData.objects;
					}

					if (operation === 'get') {
						const id = this.getNodeParameter('invoiceId', i) as string;
						responseData = await sevdeskApiRequest.call(
							this,
							'GET',
							`/Invoice/${id}`,
						);
						responseData = responseData.objects;
					}

					if (operation === 'getMany') {
						const limit = this.getNodeParameter('limit', i) as number;
						const filters = this.getNodeParameter('filters', i) as IDataObject;
						const qs: IDataObject = { limit: String(limit) };

						if (filters.status) {
							qs['status'] = filters.status;
						}
						if (filters['contact[id]']) {
							qs['contact[id]'] = filters['contact[id]'];
						}

						responseData = await sevdeskApiRequest.call(
							this,
							'GET',
							'/Invoice',
							{},
							qs,
						);
						responseData = responseData.objects;
					}

					if (operation === 'update') {
						const id = this.getNodeParameter('invoiceId', i) as string;
						const updateFields = this.getNodeParameter(
							'updateFields',
							i,
						) as IDataObject;
						responseData = await sevdeskApiRequest.call(
							this,
							'PUT',
							`/Invoice/${id}`,
							updateFields,
						);
						responseData = responseData.objects;
					}

					if (operation === 'delete') {
						const id = this.getNodeParameter('invoiceId', i) as string;
						await sevdeskApiRequest.call(this, 'DELETE', `/Invoice/${id}`);
						responseData = { success: true, id };
					}
				}

				// ==================== VOUCHER ====================
				if (resource === 'voucher') {
					if (operation === 'create') {
						const voucherType = this.getNodeParameter(
							'voucherType',
							i,
						) as string;
						const voucherDate = this.getNodeParameter(
							'voucherDate',
							i,
						) as string;
						const supplierName = this.getNodeParameter(
							'supplierName',
							i,
						) as string;
						const description = this.getNodeParameter(
							'description',
							i,
						) as string;
						const taxRule = this.getNodeParameter('taxRule', i) as number;
						const positionsData = this.getNodeParameter(
							'voucherPositions',
							i,
						) as IDataObject;
						const additionalFields = this.getNodeParameter(
							'additionalFields',
							i,
						) as IDataObject;

						// Build voucher positions for Factory endpoint
						const positions = ((positionsData.position as IDataObject[]) || []).map(
							(pos: IDataObject) => ({
								objectName: 'VoucherPos',
								mapAll: true,
								accountDatev: {
									id: pos.accountDatev || 4400,
									objectName: 'AccountDatev',
								},
								net: pos.net || 0,
								taxRate: pos.taxRate ?? 19,
							}),
						);

						// Calculate sum from positions
						const sumNet = positions.reduce(
							(sum: number, pos: any) => sum + Number(pos.net),
							0,
						);
						const sumGross = positions.reduce(
							(sum: number, pos: any) =>
								sum + Number(pos.net) * (1 + Number(pos.taxRate) / 100),
							0,
						);

						const body: IDataObject = {
							voucher: {
								objectName: 'Voucher',
								mapAll: true,
								voucherDate,
								supplierName,
								description: description || '',
								voucherType,
								creditDebit: voucherType === 'VOU' ? 'C' : 'D',
								taxRule: { id: taxRule, objectName: 'TaxRule' },
								taxType: 'default',
								currency: 'EUR',
								status: 50,
								sumNet,
								sumGross,
								payDate: (additionalFields.payDate as string) || null,
								paidAmount: (additionalFields.paidAmount as number) || 0,
							},
							voucherPosSave: positions.length > 0 ? positions : undefined,
						};

						responseData = await sevdeskApiRequest.call(
							this,
							'POST',
							'/Voucher/Factory/saveVoucher',
							body,
						);
						responseData = responseData.objects;
					}

					if (operation === 'get') {
						const id = this.getNodeParameter('voucherId', i) as string;
						responseData = await sevdeskApiRequest.call(
							this,
							'GET',
							`/Voucher/${id}`,
						);
						responseData = responseData.objects;
					}

					if (operation === 'getMany') {
						const limit = this.getNodeParameter('limit', i) as number;
						const filters = this.getNodeParameter('filters', i) as IDataObject;
						const qs: IDataObject = { limit: String(limit) };

						if (filters.voucherType) {
							qs['voucherType'] = filters.voucherType;
						}
						if (filters.status) {
							qs['status'] = filters.status;
						}

						responseData = await sevdeskApiRequest.call(
							this,
							'GET',
							'/Voucher',
							{},
							qs,
						);
						responseData = responseData.objects;
					}
				}

				const executionData = this.helpers.constructExecutionMetaData(
					this.helpers.returnJsonArray(responseData as IDataObject),
					{ itemData: { item: i } },
				);
				returnData.push(...executionData);
			} catch (error) {
				if (this.continueOnFail()) {
					const executionData = this.helpers.constructExecutionMetaData(
						this.helpers.returnJsonArray({
							error: (error as Error).message,
						}),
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
