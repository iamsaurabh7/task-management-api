import * as bcrypt from 'bcrypt';
import { envConfig } from '@task-management-api/data-access';

export class PasswordHelper {
  static async hash(password: string): Promise<string> {
    const rounds = envConfig.BCRYPT_ROUNDS || 10;
    return bcrypt.hash(password, rounds);
  }

  static async compare(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  static isStrongPassword(password: string): boolean {
    // At least 8 characters, one uppercase, one lowercase, one number, one special character
    const regex = /((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/;
    return password.length >= 8 && regex.test(password);
  }
}