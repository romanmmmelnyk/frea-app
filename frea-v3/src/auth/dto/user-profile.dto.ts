import { ApiProperty } from '@nestjs/swagger';

export class UserProfileDto {
  @ApiProperty({ example: 'user123', description: 'User ID' })
  id: string;

  @ApiProperty({ example: 'john.doe@example.com', description: 'User email' })
  email: string;

  @ApiProperty({ example: 'John', description: 'User first name', required: false })
  firstName?: string;

  @ApiProperty({ example: 'Doe', description: 'User last name', required: false })
  lastName?: string;

  @ApiProperty({ example: 'avatar.jpg', description: 'User avatar filename', required: false })
  avatar?: string;

  @ApiProperty({ example: '+1234567890', description: 'User phone number', required: false })
  phoneNumber?: string;

  @ApiProperty({ example: false, description: 'Whether 2FA is enabled' })
  twoFactorEnabled: boolean;

  @ApiProperty({ example: true, description: 'Whether 2FA setup is required' })
  twoFactorSetupRequired: boolean;
}
