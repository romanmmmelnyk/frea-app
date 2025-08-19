import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { AddressRequestDto } from './address-request.dto';

export class CompareRequestDto {
  @ApiProperty({
    description: 'Query for comparing the two properties',
    example: 'Compare these properties for rental yield potential',
  })
  @IsNotEmpty()
  @IsString()
  readonly query: string;

  @ApiProperty({
    description: 'First property details',
    type: AddressRequestDto,
  })
  @IsNotEmpty()
  readonly a: AddressRequestDto;

  @ApiProperty({
    description: 'Second property details',
    type: AddressRequestDto,
  })
  @IsNotEmpty()
  readonly b: AddressRequestDto;
}

