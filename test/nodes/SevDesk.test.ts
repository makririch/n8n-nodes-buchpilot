import {
	sevdeskApiRequest,
	sevdeskApiRequestAllItems,
} from '../../nodes/SevDesk/GenericFunctions';

// Mock n8n helpers
const mockHttpRequestWithAuth = jest.fn();
const mockContext = {
	helpers: {
		httpRequestWithAuthentication: mockHttpRequestWithAuth,
	},
	getNodeParameter: jest.fn(),
} as any;

describe('sevDesk GenericFunctions', () => {
	beforeEach(() => jest.clearAllMocks());

	describe('sevdeskApiRequest', () => {
		it('should call sevDesk API with correct base URL', async () => {
			mockHttpRequestWithAuth.mockResolvedValue({ objects: [] });

			await sevdeskApiRequest.call(mockContext, 'GET', '/Contact');

			expect(mockHttpRequestWithAuth).toHaveBeenCalledWith(
				'sevDeskApi',
				expect.objectContaining({
					method: 'GET',
					url: 'https://my.sevdesk.de/api/v1/Contact',
					json: true,
				}),
			);
		});

		it('should pass query string parameters', async () => {
			mockHttpRequestWithAuth.mockResolvedValue({ objects: [] });

			await sevdeskApiRequest.call(mockContext, 'GET', '/Contact', {}, { limit: '50' });

			expect(mockHttpRequestWithAuth).toHaveBeenCalledWith(
				'sevDeskApi',
				expect.objectContaining({
					qs: { limit: '50' },
				}),
			);
		});

		it('should pass request body for POST', async () => {
			const body = { familyname: 'Mueller' };
			mockHttpRequestWithAuth.mockResolvedValue({ objects: body });

			await sevdeskApiRequest.call(mockContext, 'POST', '/Contact', body);

			expect(mockHttpRequestWithAuth).toHaveBeenCalledWith(
				'sevDeskApi',
				expect.objectContaining({
					method: 'POST',
					body,
				}),
			);
		});

		it('should not include body when empty', async () => {
			mockHttpRequestWithAuth.mockResolvedValue({ objects: [] });

			await sevdeskApiRequest.call(mockContext, 'GET', '/Contact');

			const callArgs = mockHttpRequestWithAuth.mock.calls[0][1];
			expect(callArgs.body).toBeUndefined();
		});

		it('should handle DELETE requests', async () => {
			mockHttpRequestWithAuth.mockResolvedValue({ objects: null });

			await sevdeskApiRequest.call(mockContext, 'DELETE', '/Contact/123');

			expect(mockHttpRequestWithAuth).toHaveBeenCalledWith(
				'sevDeskApi',
				expect.objectContaining({
					method: 'DELETE',
					url: 'https://my.sevdesk.de/api/v1/Contact/123',
				}),
			);
		});

		it('should handle PUT requests with body', async () => {
			const body = { surename: 'Schmidt' };
			mockHttpRequestWithAuth.mockResolvedValue({ objects: body });

			await sevdeskApiRequest.call(mockContext, 'PUT', '/Contact/42', body);

			expect(mockHttpRequestWithAuth).toHaveBeenCalledWith(
				'sevDeskApi',
				expect.objectContaining({
					method: 'PUT',
					url: 'https://my.sevdesk.de/api/v1/Contact/42',
					body,
				}),
			);
		});
	});

	describe('sevdeskApiRequestAllItems', () => {
		it('should paginate until no more results', async () => {
			mockHttpRequestWithAuth
				.mockResolvedValueOnce({ objects: Array(100).fill({ id: '1' }) })
				.mockResolvedValueOnce({ objects: [{ id: '2' }] });

			const result = await sevdeskApiRequestAllItems.call(
				mockContext,
				'GET',
				'/Contact',
				{},
				{ limit: '100' },
			);

			expect(result).toHaveLength(101);
			expect(mockHttpRequestWithAuth).toHaveBeenCalledTimes(2);
		});

		it('should return empty array when no results', async () => {
			mockHttpRequestWithAuth.mockResolvedValueOnce({ objects: [] });

			const result = await sevdeskApiRequestAllItems.call(
				mockContext,
				'GET',
				'/Contact',
			);

			expect(result).toHaveLength(0);
			expect(mockHttpRequestWithAuth).toHaveBeenCalledTimes(1);
		});

		it('should stop after single page with fewer than limit items', async () => {
			mockHttpRequestWithAuth.mockResolvedValueOnce({
				objects: Array(50).fill({ id: '1' }),
			});

			const result = await sevdeskApiRequestAllItems.call(
				mockContext,
				'GET',
				'/Invoice',
			);

			expect(result).toHaveLength(50);
			expect(mockHttpRequestWithAuth).toHaveBeenCalledTimes(1);
		});

		it('should pass offset and limit as query parameters', async () => {
			mockHttpRequestWithAuth.mockResolvedValueOnce({
				objects: Array(100).fill({ id: '1' }),
			});
			mockHttpRequestWithAuth.mockResolvedValueOnce({ objects: [] });

			await sevdeskApiRequestAllItems.call(
				mockContext,
				'GET',
				'/Contact',
			);

			// First call: offset=0, limit=100
			expect(mockHttpRequestWithAuth).toHaveBeenNthCalledWith(
				1,
				'sevDeskApi',
				expect.objectContaining({
					qs: expect.objectContaining({
						limit: '100',
						offset: '0',
					}),
				}),
			);

			// Second call: offset=100, limit=100
			expect(mockHttpRequestWithAuth).toHaveBeenNthCalledWith(
				2,
				'sevDeskApi',
				expect.objectContaining({
					qs: expect.objectContaining({
						limit: '100',
						offset: '100',
					}),
				}),
			);
		});

		it('should handle three pages of results', async () => {
			mockHttpRequestWithAuth
				.mockResolvedValueOnce({ objects: Array(100).fill({ id: '1' }) })
				.mockResolvedValueOnce({ objects: Array(100).fill({ id: '2' }) })
				.mockResolvedValueOnce({ objects: Array(30).fill({ id: '3' }) });

			const result = await sevdeskApiRequestAllItems.call(
				mockContext,
				'GET',
				'/Voucher',
			);

			expect(result).toHaveLength(230);
			expect(mockHttpRequestWithAuth).toHaveBeenCalledTimes(3);
		});

		it('should handle null objects in response', async () => {
			mockHttpRequestWithAuth.mockResolvedValueOnce({ objects: null });

			const result = await sevdeskApiRequestAllItems.call(
				mockContext,
				'GET',
				'/Contact',
			);

			expect(result).toHaveLength(0);
			expect(mockHttpRequestWithAuth).toHaveBeenCalledTimes(1);
		});

		it('should merge additional query params with pagination params', async () => {
			mockHttpRequestWithAuth.mockResolvedValueOnce({
				objects: [{ id: '1' }],
			});

			await sevdeskApiRequestAllItems.call(
				mockContext,
				'GET',
				'/Invoice',
				{},
				{ status: '200' },
			);

			expect(mockHttpRequestWithAuth).toHaveBeenCalledWith(
				'sevDeskApi',
				expect.objectContaining({
					qs: expect.objectContaining({
						status: '200',
						limit: '100',
						offset: '0',
					}),
				}),
			);
		});
	});
});
