import { UpdatePlatformCommand } from '@catalog/application/use-cases/command/platform/update/update-platform.command';
import { Platform } from '@catalog/domain/platform/platform.model';
import { UpdatePlatformInDto } from '@catalog/infrastructure/presentation/http/controllers/platform/update/dtos/update-platform-in.dto';
import { UpdatePlatformOutDto } from '@catalog/infrastructure/presentation/http/controllers/platform/update/dtos/update-platform-out.dto';
import { Body, Controller, Param, Put } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';

@Controller('catalog/platforms')
export class UpdatePlatformController {
  constructor(private readonly commandBus: CommandBus) {}

  @Put(':id')
  async updatePlatform(
    @Param('id') platformId: string,
    @Body() updatePlatformInDto: UpdatePlatformInDto,
  ): Promise<UpdatePlatformOutDto> {
    const updatedPlatform = await this.commandBus.execute<UpdatePlatformCommand, Platform>(
      new UpdatePlatformCommand({
        id: platformId,
        title: updatePlatformInDto.title,
        description: updatePlatformInDto.description,
        status: updatePlatformInDto.status,
      }),
    );

    return new UpdatePlatformOutDto(updatedPlatform);
  }
}
