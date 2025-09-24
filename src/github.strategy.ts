import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-github2';
import { PrismaService } from './config/prisma/prisma.service';

@Injectable()
export class GithubStrategy extends PassportStrategy(Strategy, 'github') {
    constructor(private prisma: PrismaService) {
        super({
            clientID: 'Ov23liAppS5IdgMPwrAw',               // GitHub App’dan olingan
            clientSecret: '3c89ba1749a91c3dc75b46286a5c4e4162098c5f',       // GitHub App’dan olingan
            callbackURL: 'http://localhost:3000/github/callback',
            scope: ['user:email'],
        });
    }

    async validate(accessToken: string, refreshToken: string, profile: any, done: Function) {
        const { id, username, displayName, photos, emails } = profile;

        let user = await this.prisma.githubUser.findUnique({
            where: { githubId: id.toString() },
        });

        if (!user) {
            user = await this.prisma.githubUser.create({
                data: {
                    githubId: id.toString(),
                    username: username,
                    name: displayName,
                    email: emails && emails[0]?.value,
                    avatarUrl: photos && photos[0]?.value,
                    accessToken: accessToken,
                },
            });
        }
        else {
            user = await this.prisma.githubUser.update({
                where: { githubId: id.toString() },
                data: {
                    githubId: id.toString(),
                    username: username,
                    name: displayName,
                    email: emails && emails[0]?.value,
                    avatarUrl: photos && photos[0]?.value,
                    accessToken: accessToken,
                }
            })
        }

        return done(null, user);
    }
}

