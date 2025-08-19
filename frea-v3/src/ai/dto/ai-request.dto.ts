import { IsString, IsObject } from 'class-validator';

export class AiRequestDto {
  @IsString()
  query: string;

  @IsObject()
  data: any;
}
