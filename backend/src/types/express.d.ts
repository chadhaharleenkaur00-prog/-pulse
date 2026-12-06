declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: number;
        phoneNumber: string;
        role: string;
      };
    }
  }
}

export {};