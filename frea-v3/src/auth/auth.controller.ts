import { 
  Controller, 
  Post, 
  Body, 
  Res, 
  HttpStatus, 
  HttpException, 
  UseGuards, 
  Get, 
  Req,
  Put,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response, Request } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { ProfileUpdateDto } from './dto/profile-update.dto';
import { UserProfileDto } from './dto/user-profile.dto';
import { SetupTwoFactorDto, EnableTwoFactorDto, TwoFactorStatusDto } from './dto/two-factor.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import { CurrentUserType } from './types/current-user.type';
import { FileUploadService } from '../shared/file-upload.service';
import { Public } from './decorators/public.decorator';
import { diskStorage } from 'multer';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('cors-test')
  @ApiOperation({ summary: 'Test CORS configuration' })
  @ApiResponse({ status: 200, description: 'CORS test successful' })
  async testCors() {
    return { message: 'CORS is working correctly' };
  }

  @Post('signup')
  @ApiOperation({ summary: 'User registration' })
  @ApiResponse({ 
    status: 201, 
    description: 'User registered successfully', 
    type: AuthResponseDto 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Validation error or invalid input' 
  })
  @ApiResponse({ 
    status: 409, 
    description: 'User already exists' 
  })
  async signup(
    @Body() signupDto: SignupDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponseDto> {
    try {
      const result = await this.authService.signup(signupDto);
      
      // Set refresh token in httpOnly cookie
      res.cookie('refreshToken', result.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: '/',
      });

      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        'Internal server error during signup',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Post('login')
  @ApiOperation({ summary: 'User login' })
  @ApiResponse({ 
    status: 200, 
    description: 'Login successful', 
    type: AuthResponseDto 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Invalid credentials' 
  })
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponseDto> {
    try {
      const result = await this.authService.login(loginDto);
      
      // Set refresh token in httpOnly cookie
      res.cookie('refreshToken', result.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: '/',
      });

      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        'Internal server error during login',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'User logout' })
  @ApiResponse({ 
    status: 200, 
    description: 'Logout successful' 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized' 
  })
  async logout(
    @CurrentUser() user: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ message: string }> {
    try {
      await this.authService.logout(user.sub);
      
      // Clear refresh token cookie
      res.clearCookie('refreshToken', { path: '/' });
      
      return { message: 'Logged out successfully' };
    } catch (error) {
      throw new HttpException(
        'Internal server error during logout',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ 
    status: 200, 
    description: 'User profile retrieved successfully', 
    type: UserProfileDto 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized' 
  })
  async getProfile(@CurrentUser() user: CurrentUserType): Promise<UserProfileDto> {
    try {
      const userProfile = await this.authService.validateUser(user.sub);
      return {
        id: userProfile.id,
        email: userProfile.email,
        firstName: userProfile.firstName || undefined,
        lastName: userProfile.lastName || undefined,
        avatar: userProfile.avatar || undefined,
        phoneNumber: userProfile.phoneNumber || undefined,
        twoFactorEnabled: userProfile.twoFactorEnabled || false,
        twoFactorSetupRequired: !userProfile.phoneNumber && !userProfile.twoFactorEnabled,
      };
    } catch (error) {
      throw new HttpException(
        'Failed to retrieve user profile',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Post('profile/avatar')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Upload user avatar' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Avatar uploaded successfully', 
    type: UserProfileDto 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Validation error or invalid file' 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized' 
  })
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads/avatars',
      filename: (req, file, cb) => {
        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${file.originalname.substring(file.originalname.lastIndexOf('.'))}`;
        cb(null, uniqueName);
      }
    }),
    fileFilter: (req, file, cb) => {
      if (file.mimetype.match(/\/(jpg|jpeg|png)$/)) {
        cb(null, true);
      } else {
        cb(new Error('Only image files are allowed!'), false);
      }
    },
    limits: {
      fileSize: 5 * 1024 * 1024 // 5MB
    }
  }))
  async uploadAvatar(
    @CurrentUser() user: CurrentUserType,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<UserProfileDto> {
    try {
      console.log('📁 File upload received:', {
        originalname: file.originalname,
        filename: file.filename,
        mimetype: file.mimetype,
        size: file.size,
        path: file.path,
        fieldname: file.fieldname
      });

      // Check if file was properly uploaded
      if (!file) {
        throw new HttpException('No file received', HttpStatus.BAD_REQUEST);
      }

      const updatedUser = await this.authService.uploadAvatar(user.sub, file);
      
      console.log('✅ Avatar upload successful for user:', user.sub);
      
      return {
        id: updatedUser.id,
        email: updatedUser.email,
        firstName: updatedUser.firstName || undefined,
        lastName: updatedUser.lastName || undefined,
        avatar: updatedUser.avatar || undefined,
        phoneNumber: updatedUser.phoneNumber || undefined,
        twoFactorEnabled: updatedUser.twoFactorEnabled || false,
        twoFactorSetupRequired: !updatedUser.phoneNumber && !updatedUser.twoFactorEnabled,
      };
    } catch (error) {
      console.error('❌ Avatar upload error:', error);
      
      // Clean up the uploaded file from the server if there was an error
      if (file && file.filename) {
        try {
          await this.authService.deleteFile(file.path);
        } catch (cleanupError) {
          console.error('Failed to cleanup uploaded file after error:', cleanupError);
        }
      }

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        'Failed to upload avatar',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Put('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update current user profile' })
  @ApiResponse({ 
    status: 200, 
    description: 'User profile updated successfully', 
    type: UserProfileDto 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Validation error' 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized' 
  })
  async updateProfile(
    @CurrentUser() user: CurrentUserType,
    @Body() updateData: ProfileUpdateDto,
  ): Promise<UserProfileDto> {
    try {
      const updatedUser = await this.authService.updateProfile(user.sub, updateData);
      return {
        id: updatedUser.id,
        email: updatedUser.email,
        firstName: updatedUser.firstName || undefined,
        lastName: updatedUser.lastName || undefined,
        avatar: updatedUser.avatar || undefined,
        phoneNumber: updatedUser.phoneNumber || undefined,
        twoFactorEnabled: updatedUser.twoFactorEnabled || false,
        twoFactorSetupRequired: !updatedUser.phoneNumber && !updatedUser.twoFactorEnabled,
      };
    } catch (error) {
      throw new HttpException(
        'Failed to update user profile',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Public()
  @Get('refresh')
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({ 
    status: 200, 
    description: 'Token refreshed successfully', 
    type: AuthResponseDto 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Invalid refresh token' 
  })
  async refreshToken(@Res({ passthrough: true }) res: Response): Promise<AuthResponseDto> {
    try {
      // Extract refresh token from cookies
      const refreshToken = res.req.cookies?.refreshToken;
      
      if (!refreshToken) {
        throw new HttpException(
          'Refresh token not found',
          HttpStatus.UNAUTHORIZED
        );
      }

      // Verify and decode the refresh token to get user ID
      const decoded = await this.authService.verifyToken(refreshToken);
      const result = await this.authService.refreshToken(decoded.sub);
      
      // Set new refresh token in cookie
      res.cookie('refreshToken', result.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: '/',
      });

      return result;
    } catch (error) {
      // Clear invalid refresh token
      res.clearCookie('refreshToken', { path: '/' });
      
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        'Invalid refresh token',
        HttpStatus.UNAUTHORIZED
      );
    }
  }

  @Post('2fa/setup')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Set up 2FA with phone number' })
  @ApiResponse({ 
    status: 200, 
    description: '2FA setup successful', 
    type: TwoFactorStatusDto 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid phone number' 
  })
  @ApiResponse({ 
    status: 409, 
    description: 'Phone number already in use' 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized' 
  })
  async setupTwoFactor(
    @CurrentUser() user: CurrentUserType,
    @Body() setupDto: SetupTwoFactorDto,
  ): Promise<TwoFactorStatusDto> {
    try {
      return await this.authService.setupTwoFactor(user.sub, setupDto);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        'Failed to set up 2FA',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Post('2fa/enable')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Enable or disable 2FA' })
  @ApiResponse({ 
    status: 200, 
    description: '2FA status updated successfully', 
    type: TwoFactorStatusDto 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Phone number not set up' 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized' 
  })
  async enableTwoFactor(
    @CurrentUser() user: CurrentUserType,
    @Body() enableDto: EnableTwoFactorDto,
  ): Promise<TwoFactorStatusDto> {
    try {
      return await this.authService.enableTwoFactor(user.sub, enableDto);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        'Failed to update 2FA status',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Get('2fa/status')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get 2FA status' })
  @ApiResponse({ 
    status: 200, 
    description: '2FA status retrieved successfully', 
    type: TwoFactorStatusDto 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized' 
  })
  async getTwoFactorStatus(@CurrentUser() user: CurrentUserType): Promise<TwoFactorStatusDto> {
    try {
      return await this.authService.getTwoFactorStatus(user.sub);
    } catch (error) {
      throw new HttpException(
        'Failed to get 2FA status',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
