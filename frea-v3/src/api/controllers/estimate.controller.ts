import {
  BadRequestException,
  Body,
  Controller,
  Inject,
  Post,
} from '@nestjs/common';
import {
  AddressService,
  EstimateService,
  FileService,
  NamespaceService,
} from '../../shared/services';
import { AddressRequestDto } from './dto/address-request.dto';
import { CompareRequestDto } from './dto/compare-request.dto';
import { EstimateResponseDto, CompareResponseDto } from './dto/estimate-response.dto';
import { GenerateResponseDto } from './dto/generate-response.dto';
import { AiService } from '../../ai/ai.service';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBadRequestResponse,
} from '@nestjs/swagger';

@ApiTags('estimate')
@Controller('estimate')
export class EstimateController {
  @Inject() public addressService: AddressService;
  @Inject() public estimateService: EstimateService;
  @Inject() public namespaceService: NamespaceService;
  @Inject() public fileService: FileService;
  @Inject() public aiAssistant: AiService;

  @Post('generate')
  @ApiOperation({
    summary: 'Generate property data JSON',
    description: 'Generate and save property data JSON for an address without AI analysis',
  })
  @ApiBody({
    type: AddressRequestDto,
    description: 'Property address details',
  })
  @ApiResponse({
    status: 200,
    description: 'Property data generated and saved successfully',
    type: GenerateResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid request data or processing failure',
  })
  async generateData(@Body() dto: AddressRequestDto): Promise<GenerateResponseDto> {
    try {
      console.log(`\x1b[1m\x1b[36m📍 Generating data for:\x1b[0m
\x1b[33m→ City:\x1b[0m ${dto.city}
\x1b[33m→ Address:\x1b[0m ${dto.address}
\x1b[33m→ Postcode:\x1b[0m ${dto.postcode}`);

      const { filename, city } = this.namespaceService.generateFilename(
        dto.city,
        dto.postcode,
        dto.address,
      );
      const relativePath = `${city}/${filename}`;
      
      // Check if data already exists
      const existingData = this.fileService.checkIfFileExists(relativePath);
      if (existingData) {
        return {
          success: true,
          message: 'Property data already exists',
          filename,
          city,
          cached: true,
        };
      }

      // Generate new data
      const location = await this.getLocation(dto);
      const data = await this.estimateService.parseData(location);
      
      // Save to file
      this.fileService.createJson({ filename, city }, data);

      return {
        success: true,
        message: 'Property data generated and saved successfully',
        filename,
        city,
        cached: false,
      };
    } catch (error) {
      console.error('❌ Error generating property data:', error);
      throw new BadRequestException('Failed to generate property data');
    }
  }

  @Post('')
  @ApiOperation({
    summary: 'Get property estimate',
    description: 'Analyze a property and provide detailed estimation with AI-powered insights',
  })
  @ApiBody({
    type: AddressRequestDto,
    description: 'Property address and analysis query',
  })
  @ApiResponse({
    status: 200,
    description: 'Property estimate analysis completed successfully',
    type: EstimateResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid request data or processing failure',
  })
  async estimate(@Body() dto: AddressRequestDto): Promise<EstimateResponseDto> {
    // logging
    console.log(`\x1b[1m\x1b[36m📍 Incoming estimate request for:\x1b[0m
\x1b[33m→ City:\x1b[0m ${dto.city}
\x1b[33m→ Address:\x1b[0m ${dto.address}
\x1b[33m→ Postcode:\x1b[0m ${dto.postcode}`);

    const { filename, city } = this.namespaceService.generateFilename(
      dto.city,
      dto.postcode,
      dto.address,
    );
    const relativePath = `${city}/${filename}`;
    const existingEstimate = this.fileService.checkIfFileExists(relativePath);

    if (existingEstimate) {
      console.log(
        `\x1b[1m\x1b[32m✅ Cached estimate found:\x1b[0m ` +
          `\x1b[36m${dto.address}, ${dto.city} (${dto.postcode})\x1b[0m ` +
          `\x1b[90m— returning stored result.\x1b[0m`,
      );

      return await this.aiAssistant.analyze(dto.userQuery, existingEstimate);
    }

    const location = await this.getLocation(dto);

    try {
      const data = await this.estimateService.parseData(location);

      this.fileService.createJson({ filename, city }, data);

      const analysis = await this.aiAssistant.analyze(dto.userQuery, data);

      return analysis;
    } catch (e) {
      throw new BadRequestException('Failed to process estimate');
    }
  }

  @Post('compare')
  @ApiOperation({
    summary: 'Compare two properties',
    description: 'Compare two properties side by side with AI-powered analysis',
  })
  @ApiBody({
    type: CompareRequestDto,
    description: 'Properties to compare and comparison query',
  })
  @ApiResponse({
    status: 200,
    description: 'Property comparison completed successfully',
    type: CompareResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid request data or processing failure',
  })
  async compareEstimates(@Body() body: CompareRequestDto): Promise<CompareResponseDto> {
    const { query, a, b } = body;

    const resolveOrParse = async (dto: AddressRequestDto) => {
      const { filename, city } = this.namespaceService.generateFilename(
        dto.city,
        dto.postcode,
        dto.address,
      );
      const relativePath = `${city}/${filename}`;
      const existing = this.fileService.checkIfFileExists(relativePath);

      if (existing) {
        return existing;
      }

      const location = await this.getLocation(dto);
      const data = await this.estimateService.parseData(location);
      this.fileService.createJson({ filename, city }, data);
      return data;
    };

    try {
      const dataA = await resolveOrParse(a);
      const dataB = await resolveOrParse(b);

      return await this.aiAssistant.compareProperties(query, dataA, dataB);
    } catch (e) {
      throw new BadRequestException('Failed to compare properties');
    }
  }

  async getLocation(dto: AddressRequestDto) {
    const { postcode, city, address, country } = dto;
    if (!postcode || !city || !address) {
      throw new BadRequestException('postcode, city, and address are required');
    }

    const query = `${address}, ${postcode}`;
    const town = `${city}, ${country}`;
    return this.addressService.parseAddress(query, town);
  }
}
