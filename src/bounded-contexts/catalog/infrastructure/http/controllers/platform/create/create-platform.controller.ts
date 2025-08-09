import { CreatePlatformCommand } from '@catalog/application/use-cases/command/platform/create-platform.command';
import { Platform } from '@catalog/domain/platform/platform.model';
import { CreatePlatformInDto } from '@catalog/infrastructure/http/controllers/platform/create/dtos/create-platform-in.dto';
import { Controller, Post, Body } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';

@Controller('catalog/platforms')
export class PlatformController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post()
  create(@Body() createPlatformDto: CreatePlatformInDto): Promise<Platform> {
    return this.commandBus.execute<CreatePlatformCommand, Platform>(
      new CreatePlatformCommand({
        title: createPlatformDto.title,
        url: createPlatformDto.url,
        countryOfOrigin: createPlatformDto.countryOfOrigin,
        launchDate: createPlatformDto.launchDate,
        description: createPlatformDto.description,
      }),
    );
  }
}
