import { IsOptional, IsString, MinLength, MaxLength, Matches, IsPhoneNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ProfileUpdateDto {
  @ApiProperty({ 
    example: 'John', 
    description: 'User first name (2-50 characters, letters only)', 
    required: false,
    minLength: 2,
    maxLength: 50
  })
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'First name must be at least 2 characters' })
  @MaxLength(50, { message: 'First name cannot exceed 50 characters' })
  @Matches(/^[a-zA-Z\s\-']+$/, { message: 'First name can only contain letters, spaces, hyphens, and apostrophes' })
  firstName?: string;

  @ApiProperty({ 
    example: 'Doe', 
    description: 'User last name (2-50 characters, letters only)', 
    required: false,
    minLength: 2,
    maxLength: 50
  })
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Last name must be at least 2 characters' })
  @MaxLength(50, { message: 'Last name cannot exceed 50 characters' })
  @Matches(/^[a-zA-Z\s\-']+$/, { message: 'Last name can only contain letters, spaces, hyphens, and apostrophes' })
  lastName?: string;

  @ApiProperty({ 
    example: '+1234567890', 
    description: 'User phone number (international format)', 
    required: false,
    pattern: '^\\+[1-9]\\d{1,14}$'
  })
  @IsOptional()
  @IsPhoneNumber(undefined, { message: 'Please enter a valid phone number in international format (e.g., +1234567890)' })
  phoneNumber?: string;

  @ApiProperty({ 
    example: 'avatar.jpg', 
    description: 'User avatar filename', 
    required: false
  })
  @IsOptional()
  @IsString()
  avatar?: string;
}
