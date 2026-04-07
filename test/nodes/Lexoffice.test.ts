import {
	lexofficeApiRequest,
	lexofficeApiRequestAllItems,
	resetRateLimiter,
} from '../../nodes/Lexoffice/GenericFunctions';
import { verifyWebhookSignature } from '../../nodes/Lexoffice/LexofficeTrigger.node';

// Mock n8n helpers
const mockHttpRequestWithAuth = jest.fn();
const mockContext = {
	helpers: {
		httpRequestWithAuthentication: mockHttpRequestWithAuth,
	},
	getNodeParameter: jest.fn(),
} as any;

describe('Lexoffice GenericFunctions', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		resetRateLimiter();
	});

	describe('lexofficeApiRequest', () => {
		it('should call Lexoffice API with correct base URL', async () => {
			mockHttpRequestWithAuth.mockResolvedValue({ id: '123' });

			await lexofficeApiRequest.call(mockContext, 'GET', '/contacts/123');

			expect(mockHttpRequestWithAuth).toHaveBeenCalledWith(
				'lexofficeApi',
				expect.objectContaining({
					method: 'GET',
					url: 'https://api.lexoffice.io/v1/contacts/123',
					json: true,
				}),
			);
		});

		it('should pass query string parameters', async () => {
			mockHttpRequestWithAuth.mockResolvedValue({ content: [] });

			await lexofficeApiRequest.call(
				mockContext, 'GET', '/contacts', {}, { size: '25', page: '0' },
			);

			expect(mockHttpRequestWithAuth).toHaveBeenCalledWith(
				'lexofficeApi',
				expect.objectContaining({
					qs: { size: '25', page: '0' },
				}),
			);
		});

		it('should pass request body for POST', async () => {
			const body = { company: { name: 'Test GmbH' } };
			mockHttpRequestWithAuth.mockResolvedValue({ id: '456' });

			await lexofficeApiRequest.call(mockContext, 'POST', '/contacts', body);

			expect(mockHttpRequestWithAuth).toHaveBeenCalledWith(
				'lexofficeApi',
				expect.objectContaining({
					method: 'POST',
					body,
				}),
			);
		});

		it('should not include body when empty', async () => {
			mockHttpRequestWithAuth.mockResolvedValue({ id: '123' });

			await lexofficeApiRequest.call(mockContext, 'GET', '/contacts/123');

			const callArgs = mockHttpRequestWithAuth.mock.calls[0][1];
			expect(callArgs.body).toBeUndefined();
		});

		it('should pass finalize query param for invoice creation', async () => {
			mockHttpRequestWithAuth.mockResolvedValue({ id: '789' });

			await lexofficeApiRequest.call(
				mockContext, 'POST', '/invoices',
				{ voucherDate: '2026-03-15' },
				{ finalize: 'true' },
			);

			expect(mockHttpRequestWithAuth).toHaveBeenCalledWith(
				'lexofficeApi',
				expect.objectContaining({
					qs: { finalize: 'true' },
				}),
			);
		});
	});

	describe('Rate-Limiting', () => {
		it('should enforce minimum 500ms between requests', async () => {
			mockHttpRequestWithAuth.mockResolvedValue({});

			const start = Date.now();
			await lexofficeApiRequest.call(mockContext, 'GET', '/contacts/1');
			await lexofficeApiRequest.call(mockContext, 'GET', '/contacts/2');
			const elapsed = Date.now() - start;

			// Second request should have waited ~500ms
			expect(elapsed).toBeGreaterThanOrEqual(450);
		});

		it('should not delay if enough time has passed', async () => {
			mockHttpRequestWithAuth.mockResolvedValue({});

			await lexofficeApiRequest.call(mockContext, 'GET', '/contacts/1');

			// Wait 600ms manually
			await new Promise((resolve) => setTimeout(resolve, 600));

			const start = Date.now();
			await lexofficeApiRequest.call(mockContext, 'GET', '/contacts/2');
			const elapsed = Date.now() - start;

			// Should not have added extra delay
			expect(elapsed).toBeLessThan(100);
		});

		it('should reset via resetRateLimiter', async () => {
			mockHttpRequestWithAuth.mockResolvedValue({});

			await lexofficeApiRequest.call(mockContext, 'GET', '/contacts/1');
			resetRateLimiter();

			const start = Date.now();
			await lexofficeApiRequest.call(mockContext, 'GET', '/contacts/2');
			const elapsed = Date.now() - start;

			// Should not have waited since rate limiter was reset
			expect(elapsed).toBeLessThan(100);
		});
	});

	describe('lexofficeApiRequestAllItems', () => {
		it('should paginate through all pages', async () => {
			mockHttpRequestWithAuth
				.mockResolvedValueOnce({
					content: Array(100).fill({ id: '1' }),
					totalPages: 3,
				})
				.mockResolvedValueOnce({
					content: Array(100).fill({ id: '2' }),
					totalPages: 3,
				})
				.mockResolvedValueOnce({
					content: [{ id: '3' }],
					totalPages: 3,
				});

			const result = await lexofficeApiRequestAllItems.call(
				mockContext, 'GET', '/contacts',
			);

			expect(result).toHaveLength(201);
			expect(mockHttpRequestWithAuth).toHaveBeenCalledTimes(3);
		});

		it('should use page and size parameters', async () => {
			mockHttpRequestWithAuth.mockResolvedValueOnce({
				content: [{ id: '1' }],
				totalPages: 1,
			});

			await lexofficeApiRequestAllItems.call(
				mockContext, 'GET', '/contacts',
			);

			expect(mockHttpRequestWithAuth).toHaveBeenCalledWith(
				'lexofficeApi',
				expect.objectContaining({
					qs: expect.objectContaining({
						page: '0',
						size: '100',
					}),
				}),
			);
		});

		it('should stop when totalPages is reached', async () => {
			mockHttpRequestWithAuth.mockResolvedValueOnce({
				content: [{ id: '1' }],
				totalPages: 1,
			});

			await lexofficeApiRequestAllItems.call(
				mockContext, 'GET', '/contacts',
			);

			expect(mockHttpRequestWithAuth).toHaveBeenCalledTimes(1);
		});
	});

	describe('Webhook Signature Validation', () => {
		it('should return false for invalid signatures', () => {
			const result = verifyWebhookSignature(
				'{"eventType":"invoice.created"}',
				'invalidbase64signature',
			);
			expect(result).toBe(false);
		});

		it('should return false for empty signature', () => {
			const result = verifyWebhookSignature(
				'{"eventType":"invoice.created"}',
				'',
			);
			expect(result).toBe(false);
		});

		it('should return false for mismatched body', () => {
			// A valid-looking but wrong signature
			const result = verifyWebhookSignature(
				'{"eventType":"invoice.created","resourceId":"abc"}',
				'AAAA',
			);
			expect(result).toBe(false);
		});

		it('should handle malformed input gracefully', () => {
			expect(() => verifyWebhookSignature('', '')).not.toThrow();
			expect(verifyWebhookSignature('', '')).toBe(false);
		});
	});
});
