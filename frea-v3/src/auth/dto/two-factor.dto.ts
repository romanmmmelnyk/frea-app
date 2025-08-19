import { IsPhoneNumber, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SetupTwoFactorDto {
  @ApiProperty({ 
    example: '+1234567890', 
    description: 'Phone number for SMS verification (international format)',
    pattern: '^\\+[1-9]\\d{1,14}$'
  })
  @IsPhoneNumber(undefined, { message: 'Please enter a valid phone number in international format (e.g., +1234567890)' })
  phoneNumber: string;
}

export class EnableTwoFactorDto {
  @ApiProperty({ 
    example: true, 
    description: 'Whether to enable or disable 2FA',
    default: true
  })
  @IsBoolean()
  enabled: boolean;
}

export class TwoFactorStatusDto {
  @ApiProperty({ description: 'Whether 2FA is enabled' })
  twoFactorEnabled: boolean;

  @ApiProperty({ description: 'User phone number (if 2FA is enabled)', required: false })
  phoneNumber?: string;

  @ApiProperty({ description: 'Whether 2FA setup is required' })
  setupRequired: boolean;
}

