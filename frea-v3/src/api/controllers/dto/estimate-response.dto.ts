import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class EstimateResponseDto {
  @ApiProperty({
    description: 'AI response type (text, tool_use, etc.)',
    example: 'text',
  })
  readonly type: string;

  @ApiPropertyOptional({
    description: 'AI-generated property analysis text',
    example: 'This property shows strong investment potential with good rental yield prospects...',
  })
  readonly text?: string;

  @ApiPropertyOptional({
    description: 'Additional response data',
  })
  readonly data?: any;
}

export class CompareResponseDto {
  @ApiProperty({
    description: 'AI response type (text, tool_use, etc.)',
    example: 'text',
  })
  readonly type: string;

  @ApiPropertyOptional({
    description: 'AI-generated property comparison text',
    example: 'Property A shows better rental yield potential while Property B has better capital appreciation prospects...',
  })
  readonly text?: string;

  @ApiPropertyOptional({
    description: 'Additional response data',
  })
  readonly data?: any;
}
