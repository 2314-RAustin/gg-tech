import { CreatePlatformCommand } from '@catalog/application/use-cases/command/platform/create/create-platform.command';
import { Platform } from '@catalog/domain/platform/platform.model';
import { CreatePlatformInDto } from '@catalog/infrastructure/presentation/http/controllers/platform/create/dtos/create-platform-in.dto';
import { CreatePlatformOutDto } from '@catalog/infrastructure/presentation/http/controllers/platform/create/dtos/create-platform-out.dto';
import { Controller, Post, Body } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';

@Controller('catalog/platforms')
export class CreatePlatformController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post()
  async create(@Body() createPlatformDto: CreatePlatformInDto): Promise<CreatePlatformOutDto> {
    const platform = await this.commandBus.execute<CreatePlatformCommand, Platform>(
      new CreatePlatformCommand({
        title: createPlatformDto.title,
        url: createPlatformDto.url,
        countryOfOrigin: createPlatformDto.countryOfOrigin,
        launchDate: createPlatformDto.launchDate,
        description: createPlatformDto.description,
      }),
    );

    return new CreatePlatformOutDto(platform);
  }
}
