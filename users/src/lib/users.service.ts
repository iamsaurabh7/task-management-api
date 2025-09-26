import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { UserRepository } from '@task-management-api/data-access';
import { UserDocument, UserRole } from '@task-management-api/models';
import { PasswordHelper } from '@task-management-api/utils';

@Injectable()
export class UsersService {
  constructor(private readonly userRepository: UserRepository) {}

  async findAll(): Promise<UserDocument[]> {
    const users = await this.userRepository.find();
    return users.map(user => {
      const userObj = user.toObject();
      delete userObj.password;
      delete userObj.refreshToken;
      return userObj as UserDocument;
    });
  }

  async findOne(id: string): Promise<UserDocument> {
    const user = await this.userRepository.findById(id);
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const userObj = user.toObject();
    delete userObj.password;
    delete userObj.refreshToken;
    
    return userObj as UserDocument;
  }

  async update(
    id: string,
    updateData: Partial<UserDocument>
  ): Promise<UserDocument> {
    // Don't allow updating certain fields
    delete updateData.password;
    delete updateData.email;
    delete updateData.role;
    delete updateData.refreshToken;

    const user = await this.userRepository.update({ _id: id }, updateData);
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const userObj = user.toObject();
    delete userObj.password;
    delete userObj.refreshToken;
    
    return userObj as UserDocument;
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    const user = await this.userRepository.findById(userId);
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isPasswordValid = await PasswordHelper.compare(
      currentPassword,
      user.password
    );
    
    if (!isPasswordValid) {
      throw new ConflictException('Current password is incorrect');
    }

    const hashedPassword = await PasswordHelper.hash(newPassword);
    await this.userRepository.update(
      { _id: userId },
      { password: hashedPassword }
    );
  }

  async promoteToAdmin(userId: string): Promise<UserDocument> {
    const user = await this.userRepository.update(
      { _id: userId },
      { role: UserRole.ADMIN }
    );
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const userObj = user.toObject();
    delete userObj.password;
    delete userObj.refreshToken;
    
    return userObj as UserDocument;
  }

  async deactivate(userId: string): Promise<void> {
    const user = await this.userRepository.deactivateUser(userId);
    
    if (!user) {
      throw new NotFoundException('User not found');
    }
  }

  async activate(userId: string): Promise<void> {
    const user = await this.userRepository.activateUser(userId);
    
    if (!user) {
      throw new NotFoundException('User not found');
    }
  }

  async getUserStats() {
    return this.userRepository.getUserStats();
  }
}
