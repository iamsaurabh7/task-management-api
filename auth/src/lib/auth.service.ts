import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  RegisterDto,
  LoginDto,
  JwtPayload,
  UserDocument,
  UserRole,
} from '@task-management-api/models';
import { UserRepository, envConfig } from '@task-management-api/data-access';
import { PasswordHelper } from '@task-management-api/utils';

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto): Promise<UserDocument> {
    const { email, password, firstName, lastName } = registerDto;

    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    if (!PasswordHelper.isStrongPassword(password)) {
      throw new BadRequestException(
        'Password must be at least 8 characters and contain uppercase, lowercase, number and special character',
      );
    }

    const hashedPassword = await PasswordHelper.hash(password);

    const user = await this.userRepository.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      firstName,
      lastName,
      role: UserRole.USER,
      isActive: true,
    });

    const userObj = user.toObject();
    delete userObj.password;
    
    return userObj as UserDocument;
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.userRepository.updateLastLogin(user.id);

    const tokens = await this.generateTokens(user);
    
    await this.userRepository.updateRefreshToken(user.id, tokens.refresh_token);

    const userObj = user.toObject();
    delete userObj.password;
    delete userObj.refreshToken;

    return {
      ...tokens,
      user: userObj,
    };
  }

  async validateUser(email: string, password: string): Promise<UserDocument | null> {
    const user = await this.userRepository.findByEmail(email);
    
    if (!user) {
      return null;
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    const isPasswordValid = await PasswordHelper.compare(password, user.password);
    
    if (!isPasswordValid) {
      return null;
    }

    return user;
  }

  async generateTokens(user: UserDocument) {
    const payload: JwtPayload = {
      sub: user.id || user._id.toString(),
      email: user.email,
      role: user.role,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: envConfig.JWT_SECRET,
        expiresIn: envConfig.JWT_EXPIRES_IN,
      }),
      this.jwtService.signAsync(payload, {
        secret: envConfig.JWT_REFRESH_SECRET,
        expiresIn: envConfig.JWT_REFRESH_EXPIRES_IN,
      }),
    ]);

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      token_type: 'Bearer',
      expires_in: envConfig.JWT_EXPIRES_IN,
    };
  }

  async refreshTokens(refreshToken: string) {
    try {
      const payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: envConfig.JWT_REFRESH_SECRET,
      });

      const user = await this.userRepository.findByRefreshToken(refreshToken);
      
      if (!user) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      if (!user.isActive) {
        throw new UnauthorizedException('Account is deactivated');
      }

      const tokens = await this.generateTokens(user);
      
      // Update refresh token
      await this.userRepository.updateRefreshToken(user.id, tokens.refresh_token);

      return tokens;
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string): Promise<void> {
    await this.userRepository.updateRefreshToken(userId, null);
  }

  async getProfile(userId: string): Promise<UserDocument> {
    const user = await this.userRepository.findById(userId);
    
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const userObj = user.toObject();
    delete userObj.password;
    delete userObj.refreshToken;
    
    return userObj as UserDocument;
  }
}
