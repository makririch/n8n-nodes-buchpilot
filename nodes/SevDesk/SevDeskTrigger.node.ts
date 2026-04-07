import {
	type IPollFunctions,
	type INodeExecutionData,
	type INodeType,
	type INodeTypeDescription,
	type IDataObject,
	NodeConnectionTypes,
} from 'n8n-workflow';
import { sevdeskApiRequest } from './GenericFunctions';

export class SevDeskTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'sevDesk Trigger',
		name: 'sevDeskTrigger',
		icon: 'file:sevdesk.svg',
		group: ['trigger'],
		version: 1,
		description: 'Startet Workflow bei neuen Kontakten, Rechnungen oder Belegen',
		defaults: { name: 'sevDesk Trigger' },
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		polling: true,
		credentials: [{ name: 'sevDeskApi', required: true }],
		properties: [
			{
				displayName: 'Event',
				name: 'event',
				type: 'options',
				options: [
					{ name: 'Neue Rechnung', value: 'newInvoice' },
					{ name: 'Neuer Kontakt', value: 'newContact' },
					{ name: 'Neuer Beleg', value: 'newVoucher' },
					{
						name: 'Rechnungsstatus geaendert',
						value: 'invoiceStatusChanged',
					},
				],
				default: 'newInvoice',
				required: true,
			},
		],
	};

	async poll(this: IPollFunctions): Promise<INodeExecutionData[][] | null> {
		const event = this.getNodeParameter('event') as string;
		const webhookData = this.getWorkflowStaticData('node');
		const now = new Date().toISOString();
		const lastTimestamp = (webhookData.lastTimestamp as string) || now;

		let endpoint: string;
		let dateField: string;

		switch (event) {
			case 'newInvoice':
				endpoint = '/Invoice';
				dateField = 'create';
				break;
			case 'newContact':
				endpoint = '/Contact';
				dateField = 'create';
				break;
			case 'newVoucher':
				endpoint = '/Voucher';
				dateField = 'create';
				break;
			case 'invoiceStatusChanged':
				endpoint = '/Invoice';
				dateField = 'update';
				break;
			default:
				return null;
		}

		const response = await sevdeskApiRequest.call(
			this,
			'GET',
			endpoint,
			{},
			{ limit: '50', orderBy: `${dateField}[desc]` },
		);

		const objects = (response.objects as IDataObject[]) || [];
		const items = objects.filter(
			(item: IDataObject) =>
				new Date(item[dateField] as string) > new Date(lastTimestamp),
		);

		if (items.length === 0) {
			return null;
		}

		webhookData.lastTimestamp = now;

		return [items.map((item: IDataObject) => ({ json: item }))];
	}
}
