import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '@task-management-api/models';
import { BaseRepository } from './base.repository';

@Injectable()
export class UserRepository extends BaseRepository<UserDocument> {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>
  ) {
    super(userModel);
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.findOne({ email: email.toLowerCase() });
  }

  async updateLastLogin(userId: string): Promise<UserDocument | null> {
    return this.update(
      { _id: userId },
      { lastLogin: new Date() }
    );
  }

  async updateRefreshToken(
    userId: string,
    refreshToken: string | null
  ): Promise<UserDocument | null> {
    return this.update(
      { _id: userId },
      { refreshToken }
    );
  }

  async findByRefreshToken(refreshToken: string): Promise<UserDocument | null> {
    return this.findOne({ refreshToken });
  }

  async deactivateUser(userId: string): Promise<UserDocument | null> {
    return this.update(
      { _id: userId },
      { isActive: false }
    );
  }

  async activateUser(userId: string): Promise<UserDocument | null> {
    return this.update(
      { _id: userId },
      { isActive: true }
    );
  }

  async getUserStats(): Promise<any> {
    return this.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 },
        },
      },
    ]);
  }
}