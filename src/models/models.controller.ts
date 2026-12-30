import { ModelsService } from './models.service';
import { Body, Controller, Post, Res } from '@nestjs/common';
import type { Response } from 'express';

@Controller('models')
export class ModelsController {
  constructor(private readonly modelsService: ModelsService) {}

  @Post('chat')
  baseChat(@Body() body: { message: string }) {
    return this.modelsService.baseChat(body.message);
  }

  @Post('chat-system')
  baseChatSystem(@Body() body: { system?: string; message: string }) {
    return this.modelsService.baseChatSystem(body);
  }

  @Post('chat-stream')
  baseChatStream(
    @Body() body: { system?: string; message: string },
    @Res() res: Response,
  ) {
    return this.modelsService.baseChatStream(body, res);
  }

  @Post('chat-parser')
  baseChatParser(@Body() body: { system?: string; message: string }) {
    return this.modelsService.baseChatParser(body);
  }
}
