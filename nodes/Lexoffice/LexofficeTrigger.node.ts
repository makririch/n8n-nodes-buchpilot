import {
	IHookFunctions,
	IWebhookFunctions,
	INodeType,
	INodeTypeDescription,
	IWebhookResponseData,
	IDataObject,
	NodeConnectionTypes,
} from 'n8n-workflow';
import { createVerify } from 'crypto';
import { lexofficeApiRequest } from './GenericFunctions';

/**
 * Lexoffice Public Key fuer RSA-SHA512 Signatur-Validierung.
 * Quelle: https://developers.lexoffice.io/docs/#event-subscriptions-webhook-callback-signature
 */
const LEXOFFICE_PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAripMnJjSeSO0POrVO/ID
vFOvSb0qPfGEkHBi1Sn0wMbn7DKLOAG5VxMxfZ5cTnJcJD+TYzSIjII4pF59LPM
M6buxJBp7bElPotFvUeaIAlxVkMPPkNLBcHqUQ+LEjXLLuITc6wGDzctO1pRdnt2
L8TBM3GZ2kFkVb5C66ChAlhLyqT2ggPImDxJiixMtBx1VNjr/rLiWe2W5SL0rnWe
Xw+OWDnp4sCFOHlZlYOqfKxRSRfhb0sMKdcEzJJ0vUBuyMHXPMoknIjPJTpxvlOr
LzSTRlaPqNdpjPWNQMLPZZfArIzAIwYErJeSeSwiLDFSvs/TXbCGXsNjk1YlQ7GV
3wIDAQAB
-----END PUBLIC KEY-----`;

/**
 * Validiert die RSA-SHA512 Signatur eines Lexoffice Webhook-Callbacks.
 */
export function verifyWebhookSignature(
	body: string,
	signature: string,
): boolean {
	try {
		const verifier = createVerify('RSA-SHA512');
		verifier.update(body, 'utf8');
		return verifier.verify(LEXOFFICE_PUBLIC_KEY, signature, 'base64');
	} catch {
		return false;
	}
}

export class LexofficeTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Lexoffice Trigger',
		name: 'lexofficeTrigger',
		icon: 'file:lexoffice.svg',
		group: ['trigger'],
		version: 1,
		subtitle: '={{$parameter["eventType"]}}',
		description: 'Startet Workflow bei Lexoffice-Events (Webhooks mit RSA-SHA512 Signatur)',
		defaults: { name: 'Lexoffice Trigger' },
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{ name: 'lexofficeApi', required: true },
		],
		webhooks: [
			{
				name: 'default',
				httpMethod: 'POST',
				responseMode: 'onReceived',
				path: 'webhook',
			},
		],
		properties: [
			{
				displayName: 'Event',
				name: 'eventType',
				type: 'options',
				required: true,
				options: [
					{
						name: 'Contact Changed',
						value: 'contact.changed',
						description: 'Kontakt wurde erstellt oder aktualisiert',
					},
					{
						name: 'Invoice Created',
						value: 'invoice.created',
						description: 'Neue Rechnung wurde erstellt',
					},
					{
						name: 'Payment Changed',
						value: 'payment.changed',
						description: 'Zahlungsstatus wurde geaendert',
					},
				],
				default: 'invoice.created',
			},
			{
				displayName: 'Validate Signature',
				name: 'validateSignature',
				type: 'boolean',
				default: true,
				description: 'Whether to validate the RSA-SHA512 signature in the X-Lxo-Signature header. Recommended for production use.',
			},
		],
	};

	webhookMethods = {
		default: {
			/**
			 * Prueft ob bereits eine Event-Subscription fuer diesen Event-Type existiert.
			 */
			async checkExists(this: IHookFunctions): Promise<boolean> {
				const webhookData = this.getWorkflowStaticData('node');
				const subscriptionId = webhookData.subscriptionId as string | undefined;

				if (!subscriptionId) {
					return false;
				}

				try {
					await lexofficeApiRequest.call(
						this,
						'GET',
						`/event-subscriptions/${subscriptionId}`,
					);
					return true;
				} catch {
					// Subscription existiert nicht mehr
					delete webhookData.subscriptionId;
					return false;
				}
			},

			/**
			 * Erstellt eine neue Event-Subscription bei Lexoffice.
			 */
			async create(this: IHookFunctions): Promise<boolean> {
				const webhookData = this.getWorkflowStaticData('node');
				const eventType = this.getNodeParameter('eventType') as string;
				const webhookUrl = this.getNodeWebhookUrl('default');

				if (!webhookUrl) {
					return false;
				}

				const body = {
					eventType,
					callbackUrl: webhookUrl,
				};

				const response = await lexofficeApiRequest.call(
					this,
					'POST',
					'/event-subscriptions',
					body,
				);

				webhookData.subscriptionId = response.subscriptionId || response.id;
				return true;
			},

			/**
			 * Loescht die Event-Subscription bei Lexoffice beim Deaktivieren.
			 */
			async delete(this: IHookFunctions): Promise<boolean> {
				const webhookData = this.getWorkflowStaticData('node');
				const subscriptionId = webhookData.subscriptionId as string | undefined;

				if (!subscriptionId) {
					return true;
				}

				try {
					await lexofficeApiRequest.call(
						this,
						'DELETE',
						`/event-subscriptions/${subscriptionId}`,
					);
				} catch {
					// Ignore errors during cleanup
				}

				delete webhookData.subscriptionId;
				return true;
			},
		},
	};

	/**
	 * Verarbeitet eingehende Webhook-Events von Lexoffice.
	 * Validiert optional die RSA-SHA512 Signatur.
	 */
	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		const bodyData = this.getBodyData();
		const headerData = this.getHeaderData();
		const validateSignature = this.getNodeParameter('validateSignature') as boolean;

		if (validateSignature) {
			const signature = headerData['x-lxo-signature'] as string | undefined;

			if (!signature) {
				// Keine Signatur vorhanden — Request ablehnen
				return {
					webhookResponse: 'Signature missing',
					workflowData: undefined,
				};
			}

			// Fuer die Signatur-Validierung brauchen wir den Raw-Body
			const req = this.getRequestObject();
			const rawBody = (req as any).rawBody || JSON.stringify(bodyData);

			const isValid = verifyWebhookSignature(
				typeof rawBody === 'string' ? rawBody : rawBody.toString('utf8'),
				signature,
			);

			if (!isValid) {
				return {
					webhookResponse: 'Invalid signature',
					workflowData: undefined,
				};
			}
		}

		return {
			workflowData: [
				this.helpers.returnJsonArray(bodyData as IDataObject),
			],
		};
	}
}
