import { Request, Response } from 'express';
import { AuthController } from '../controllers/AuthController';
import { AuthService } from '../services/AuthService';

jest.mock('../services/AuthService');

describe('AuthController', () => {
  let authController: AuthController;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockAuthService: jest.Mocked<AuthService>;

  beforeEach(() => {
    authController = new AuthController();
    mockAuthService = new AuthService() as jest.Mocked<AuthService>;
    (authController as any).authService = mockAuthService;

    mockRequest = {
      body: {},
    };

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
      };

      mockRequest.body = userData;
      const mockResult = {
        user: { id: '1', email: userData.email, firstName: userData.firstName },
        token: 'mock-token',
        refreshToken: 'mock-refresh-token',
      };

      mockAuthService.register = jest.fn().mockResolvedValue(mockResult);

      await authController.register(mockRequest as Request, mockResponse as Response);

      expect(mockAuthService.register).toHaveBeenCalledWith(
        userData.email,
        userData.password,
        userData.firstName,
        userData.lastName
      );
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith(mockResult);
    });
  });

  describe('login', () => {
    it('should login user successfully', async () => {
      mockRequest.body = {
        email: 'test@example.com',
        password: 'password123',
      };

      const mockResult = {
        user: { id: '1', email: 'test@example.com' },
        token: 'mock-token',
        refreshToken: 'mock-refresh-token',
      };

      mockAuthService.login = jest.fn().mockResolvedValue(mockResult);

      await authController.login(mockRequest as Request, mockResponse as Response);

      expect(mockAuthService.login).toHaveBeenCalledWith(
        mockRequest.body.email,
        mockRequest.body.password
      );
      expect(mockResponse.json).toHaveBeenCalledWith(mockResult);
    });
  });
});

