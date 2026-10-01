import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { Public } from '../decorators/public.decorator';
import { CurrentUser, CurrentUser as CurrentUserType } from '../decorators/current-user.decorator';

@ApiTags('example')
@Controller('example')
export class ExampleController {
  
  @Public()
  @Get('public')
  @ApiOperation({ summary: 'Public endpoint' })
  getPublicData() {
    return { message: 'This is public data', timestamp: new Date() };
  }

  @Get('protected')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Protected endpoint' })
  getProtectedData(@CurrentUser() user: CurrentUserType) {
    return { 
      message: 'This is protected data', 
      user: { id: user.sub, email: user.email },
      timestamp: new Date() 
    };
  }

  @Post('admin-only')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Admin only endpoint' })
  adminOnlyEndpoint(@CurrentUser() user: CurrentUserType) {
    return { 
      message: 'Admin access granted', 
      user: { id: user.sub, email: user.email },
      timestamp: new Date() 
    };
  }

  @Get('moderator-or-admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('moderator', 'admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Moderator or admin endpoint' })
  moderatorOrAdminEndpoint(@CurrentUser() user: CurrentUserType) {
    return { 
      message: 'Moderator or admin access granted', 
      user: { id: user.sub, email: user.email },
      timestamp: new Date() 
    };
  }
}

