/**
 * Mock Pi Network SDK for development
 * In a real Pi Browser environment, this would interface with window.Pi
 */

export interface PiUser {
  uid: string;
  username: string;
}

export interface PiPayment {
  identifier: string;
  user_uid: string;
  amount: number;
  memo: string;
  metadata: any;
  to_address: string;
}

class PiService {
  private user: PiUser | null = null;

  async authenticate(): Promise<PiUser> {
    // Simulate Pi SDK authentication
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockUser = {
          uid: 'pi-user-' + Math.random().toString(36).substr(2, 9),
          username: 'PiPioneer'
        };
        this.user = mockUser;
        resolve(mockUser);
      }, 1000);
    });
  }

  async createPayment(amount: number, memo: string, productId: string): Promise<string> {
    // Simulate Pi SDK payment flow
    console.log(`Creating Pi payment: ${amount} π for ${memo}`);
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve('pi-tx-' + Math.random().toString(36).substr(2, 12));
      }, 2000);
    });
  }

  getCurrentUser() {
    return this.user;
  }
}

export const piService = new PiService();
