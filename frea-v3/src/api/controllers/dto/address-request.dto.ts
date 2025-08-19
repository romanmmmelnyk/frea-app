import { IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AddressRequestDto {
  @ApiProperty({
    description: 'Property address (e.g., "123 Main Street")',
    example: '123 Main Street',
  })
  @IsNotEmpty()
  readonly address: string;

  @ApiPropertyOptional({
    description: 'Property postcode',
    example: 'SW1A 1AA',
  })
  @IsOptional()
  readonly postcode?: string;

  @ApiProperty({
    description: 'Country name',
    example: 'United Kingdom',
  })
  @IsNotEmpty()
  readonly country?: string;

  @ApiProperty({
    description: 'City name',
    example: 'London',
  })
  @IsNotEmpty()
  readonly city: string;

  @ApiPropertyOptional({
    description: 'User query for AI analysis',
    example: 'Analyze this property for investment potential',
  })
  @IsOptional()
  readonly userQuery: string;
}
