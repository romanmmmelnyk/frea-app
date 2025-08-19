import { ApiProperty } from '@nestjs/swagger';

export class GenerateResponseDto {
  @ApiProperty({
    description: 'Whether the operation was successful',
    example: true,
  })
  readonly success: boolean;

  @ApiProperty({
    description: 'Success or error message',
    example: 'Property data generated and saved successfully',
  })
  readonly message: string;

  @ApiProperty({
    description: 'Generated filename for the JSON data',
    example: 'sw1a-1aa-123-main-street.json',
  })
  readonly filename: string;

  @ApiProperty({
    description: 'City name',
    example: 'London',
  })
  readonly city: string;

  @ApiProperty({
    description: 'Whether the data was retrieved from cache',
    example: false,
  })
  readonly cached: boolean;
}

