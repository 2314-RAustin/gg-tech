import { PlatformService } from '@catalog/application/platform.service';
import { Platform } from '@catalog/domain/platform/platform.model';
import { CreatePlatformDto } from '@catalog/infrastructure/http/dtos/create-platform.dto';
import { Controller, Post, Body } from '@nestjs/common';

@Controller('platforms')
export class PlatformController {
  constructor(private readonly platformService: PlatformService) {}

  @Post()
  create(@Body() createPlatformDto: CreatePlatformDto): Promise<Platform> {
    return this.platformService.create(createPlatformDto);
  }
}
