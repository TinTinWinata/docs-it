import { createApiResponse, createApiError, AppError } from './index';

describe('Shared utilities', () => {
  describe('createApiResponse', () => {
    it('should create a successful API response', () => {
      const data = { message: 'test' };
      const response = createApiResponse(data, 'Success');

      expect(response.success).toBe(true);
      expect(response.data).toEqual(data);
      expect(response.message).toBe('Success');
    });
  });

  describe('createApiError', () => {
    it('should create an error API response', () => {
      const error = 'Something went wrong';
      const response = createApiError(error);

      expect(response.success).toBe(false);
      expect(response.error).toBe(error);
    });
  });

  describe('AppError', () => {
    it('should create an application error', () => {
      const error = new AppError(404, 'Not found');

      expect(error.statusCode).toBe(404);
      expect(error.message).toBe('Not found');
      expect(error.isOperational).toBe(true);
      expect(error.name).toBe('AppError');
    });
  });
});