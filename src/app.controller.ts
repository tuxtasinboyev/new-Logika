import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  Res,
  UseGuards
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { WeekDay } from '@prisma/client';
import { AppService } from './app.service';

@ApiTags('Groups') // Swagger’da guruhlash
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  // Guruh yaratish
  @Post('groups')
  @ApiOperation({ summary: 'Yangi guruh yaratish' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Frontend Group' },
        startDate: { type: 'string', format: 'date', example: '2025-10-01' },
        daysOfWeek: {
          type: 'array',
          items: { type: 'string', enum: Object.values(WeekDay) },
          example: ['MON', 'WED', 'FRI'],
        },
        durationMonth: { type: 'number', example: 2 },
      },
      required: ['name', 'startDate', 'daysOfWeek', 'durationMonth'],
    },
  })
  @ApiResponse({ status: 201, description: 'Guruh yaratildi.' })
  async createGroup(@Body() body: {
    name: string;
    startDate: string;
    daysOfWeek: WeekDay[];
    durationMonth: number;
  }) {
    return this.appService.createGroup({
      name: body.name,
      startDate: new Date(body.startDate),
      daysOfWeek: body.daysOfWeek,
      durationMonth: body.durationMonth,
    });
  }

  @Get('groups')
  @ApiOperation({ summary: 'Barcha guruhlarni olish' })
  @ApiResponse({ status: 200, description: 'Guruhlar ro‘yxati' })
  async getGroups() {
    return this.appService.getGroups();
  }

  @Get('groups/:id')
  @ApiOperation({ summary: 'Bitta guruhni olish' })
  @ApiParam({ name: 'id', type: 'number', example: 1 })
  @ApiResponse({ status: 200, description: 'Guruh maʼlumoti' })
  async getGroupById(@Param('id') id: string) {
    const groups = await this.appService.getGroups();
    return groups.find((g) => g.id === Number(id));
  }

  @Get('github')
  @UseGuards(AuthGuard('github'))
  async githubLogin() {
    // GitHubga yo‘naltiriladi
  }

  @Get('github/callback')
  @UseGuards(AuthGuard('github'))
  async githubCallback(@Req() req: any, @Res() res: any) {
    const { accessToken, username, avatarUrl, name } = req.user;

    return res.redirect(
      `http://localhost:3001/github-success?token=${encodeURIComponent(accessToken)}&username=${encodeURIComponent(
        username,
      )}&name=${encodeURIComponent(name)}&avatar=${encodeURIComponent(avatarUrl)}`,
    );
  }



}
