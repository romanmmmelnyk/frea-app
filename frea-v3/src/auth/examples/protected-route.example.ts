// Example of how to use the auth module in other controllers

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
  
  // Public route - no authentication required
  @Public()
  @Get('public')
  @ApiOperation({ summary: 'Public endpoint' })
  getPublicData() {
    return { message: 'This is public data', timestamp: new Date() };
  }

  // Protected route - authentication required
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

  // Role-based protected route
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

  // Multiple roles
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

/*
Usage in your application:

1. Import the auth module in your feature module:
   import { AuthModule } from '../auth/auth.module';

2. Use the guards and decorators:
   - @Public() - Makes a route public (no auth required)
   - @UseGuards(JwtAuthGuard) - Protects a route (auth required)
   - @CurrentUser() - Gets the current authenticated user
   - @Roles('admin') - Requires specific roles
   - @UseGuards(RolesGuard) - Enables role-based access control

3. The JWT guard is applied globally, so all routes are protected by default.
   Use @Public() for routes that don't need authentication.

4. Access tokens should be sent in the Authorization header:
   Authorization: Bearer <your-jwt-token>

5. Refresh tokens are automatically handled via HTTP-only cookies.
*/
