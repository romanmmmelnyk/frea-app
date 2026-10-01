import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { FileUploadService } from '../shared/file-upload.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { SetupTwoFactorDto, EnableTwoFactorDto, TwoFactorStatusDto } from './dto/two-factor.dto';
import * as bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private fileUploadService: FileUploadService,
  ) {}

  private createUserResponse(user: any) {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName || undefined,
      lastName: user.lastName || undefined,
      avatar: user.avatar || undefined,
      phoneNumber: user.phoneNumber || undefined,
      twoFactorEnabled: user.twoFactorEnabled || false,
      twoFactorSetupRequired: !user.phoneNumber && !user.twoFactorEnabled,
    };
  }

  async signup(signupDto: SignupDto): Promise<AuthResponseDto> {
    const { email, password, firstName, lastName } = signupDto;

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
        twoFactorEnabled: false,
      },
    });

    const accessToken = this.jwtService.sign({ sub: user.id, email: user.email });
    const refreshToken = this.jwtService.sign(
      { sub: user.id, email: user.email },
      { expiresIn: '7d' }
    );

    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken },
    });

    return {
      accessToken,
      user: this.createUserResponse(user),
    };
  }

  async handleGoogleOAuth(profile: any): Promise<AuthResponseDto> {
    const { email, firstName, lastName, avatar, googleId } = profile;

    let user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { googleId },
        ],
      },
    });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          email,
          googleId,
          firstName,
          lastName,
          avatar,
          twoFactorEnabled: false,
        },
      });
    } else if (!user.googleId) {
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          googleId,
          firstName: firstName || user.firstName,
          lastName: lastName || user.lastName,
          avatar: avatar || user.avatar,
        },
      });
    }

    const accessToken = this.jwtService.sign({ sub: user.id, email: user.email });
    const refreshToken = this.jwtService.sign(
      { sub: user.id, email: user.email },
      { expiresIn: '7d' }
    );

    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken },
    });

    return {
      accessToken,
      user: this.createUserResponse(user),
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const { email, password } = loginDto;

    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.password) {
      throw new UnauthorizedException('This account requires Google OAuth login');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const accessToken = this.jwtService.sign({ sub: user.id, email: user.email });
    const refreshToken = this.jwtService.sign(
      { sub: user.id, email: user.email },
      { expiresIn: '7d' }
    );

    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken },
    });

    return {
      accessToken,
      user: this.createUserResponse(user),
    };
  }

  async logout(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });
  }

  async refreshToken(userId: string): Promise<AuthResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.refreshToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const accessToken = this.jwtService.sign({ sub: user.id, email: user.email });
    const refreshToken = this.jwtService.sign(
      { sub: user.id, email: user.email },
      { expiresIn: '7d' }
    );

    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken },
    });

    return {
      accessToken,
      user: this.createUserResponse(user),
    };
  }

  async validateUser(userId: string): Promise<any> {
    return this.prisma.user.findUnique({
      where: { id: userId },
    });
  }

  async updateProfile(userId: string, updateData: { firstName?: string; lastName?: string; phoneNumber?: string; avatar?: string }): Promise<any> {
    if (updateData.avatar) {
      const currentUser = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { avatar: true }
      });
      
      if (currentUser?.avatar) {
        await this.fileUploadService.deleteAvatar(currentUser.avatar);
      }
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: updateData,
    });
  }

  async uploadAvatar(userId: string, file: Express.Multer.File): Promise<any> {
    try {
      console.log('🔍 Processing avatar upload for user:', userId);
      console.log('📁 File details:', {
        originalname: file.originalname,
        filename: file.filename,
        mimetype: file.mimetype,
        size: file.size,
        path: file.path,
        fieldname: file.fieldname,
        encoding: file.encoding
      });

      if (!file) {
        throw new BadRequestException('No file received');
      }

      if (!file.originalname || !file.mimetype) {
        throw new BadRequestException('Invalid file data received');
      }

      const isValidFile = await this.fileUploadService.validateFile(file);
      if (!isValidFile) {
        throw new BadRequestException('Invalid file format or size. Please upload a JPG or PNG image under 5MB.');
      }

      let filename = file.filename;
      if (!filename) {
        const ext = file.originalname.split('.').pop();
        filename = `${uuidv4()}.${ext}`;
        console.log('🔧 Generated filename:', filename);
      }

      console.log('✅ File validation passed, filename:', filename);

      const currentUser = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { avatar: true }
      });
      
      if (currentUser?.avatar) {
        console.log('🗑️ Deleting old avatar:', currentUser.avatar);
        await this.fileUploadService.deleteAvatar(currentUser.avatar);
      }

      console.log('💾 Updating user with new avatar:', filename);
      const updatedUser = await this.prisma.user.update({
        where: { id: userId },
        data: { avatar: filename },
      });

      console.log('✅ User updated successfully:', updatedUser.id);
      return updatedUser;
    } catch (error) {
      console.error('💥 Avatar upload error in service:', error);
      
      if (file && file.filename) {
        try {
          await this.fileUploadService.deleteAvatar(file.filename);
          console.log('🧹 Cleaned up uploaded file after error');
        } catch (cleanupError) {
          console.error('Failed to cleanup uploaded file after error:', cleanupError);
        }
      }

      if (error instanceof BadRequestException) {
        throw error;
      }

      throw new BadRequestException('Failed to upload avatar. Please try again.');
    }
  }

  async deleteFile(filePath: string): Promise<void> {
    try {
      const filename = filePath.split('/').pop();
      if (filename) {
        await this.fileUploadService.deleteAvatar(filename);
      }
    } catch (error) {
      console.error('Failed to delete file:', error);
    }
  }

  async setupTwoFactor(userId: string, setupDto: SetupTwoFactorDto): Promise<TwoFactorStatusDto> {
    const { phoneNumber } = setupDto;

    const existingUser = await this.prisma.user.findFirst({
      where: {
        phoneNumber,
        id: { not: userId },
      },
    });

    if (existingUser) {
      throw new ConflictException('This phone number is already registered with another account');
    }

    const twoFactorSecret = randomBytes(32).toString('hex');

    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        phoneNumber,
        twoFactorSecret,
        twoFactorEnabled: false,
      },
    });

    return {
      twoFactorEnabled: user.twoFactorEnabled,
      phoneNumber: user.phoneNumber || undefined,
      setupRequired: false,
    };
  }

  async enableTwoFactor(userId: string, enableDto: EnableTwoFactorDto): Promise<TwoFactorStatusDto> {
    const { enabled } = enableDto;

    if (enabled) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user || !user.phoneNumber) {
        throw new BadRequestException('Phone number must be set up before enabling 2FA');
      }
    }

    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        twoFactorEnabled: enabled,
      },
    });

    return {
      twoFactorEnabled: user.twoFactorEnabled,
      phoneNumber: user.phoneNumber || undefined,
      setupRequired: !user.phoneNumber && !user.twoFactorEnabled,
    };
  }

  async getTwoFactorStatus(userId: string): Promise<TwoFactorStatusDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return {
      twoFactorEnabled: user.twoFactorEnabled,
      phoneNumber: user.phoneNumber || undefined,
      setupRequired: !user.phoneNumber && !user.twoFactorEnabled,
    };
  }

  async verifyToken(token: string): Promise<any> {
    try {
      return this.jwtService.verify(token);
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
