import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './config/prisma/prisma.module';
import { GithubStrategy } from './github.strategy';
import { PassportModule } from '@nestjs/passport';

@Module({
  imports: [PrismaModule, PassportModule.register({ session: true })],
  controllers: [AppController],
  providers: [AppService, GithubStrategy],
})
export class AppModule {}
