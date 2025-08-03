import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateLikeInput } from './dto/create-like.input';
import { UpdateLikeInput } from './dto/update-like.input';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class LikeService {
  constructor(private readonly prisma: PrismaService) {}

  async likePost(userId: number, postId: number): Promise<boolean> {
    try {
      await this.prisma.like.create({
        data: {
          userId,
          postId,
        },
      });
      return true;
    } catch (error) {
      throw new BadRequestException('You have already liked this post');
    }
  }

  async unlikePost(userId: number, postId: number): Promise<boolean> {
    try {
      await this.prisma.like.delete({
        where: {
          userId_postId: {
            userId,
            postId,
          },
        },
      });
      return true;
    } catch (error) {
      throw new BadRequestException('You have not liked this post');
    }
  }

  async postLikeCount(postId: number): Promise<number> {
    return await this.prisma.like.count({
      where: {
        postId,
      },
    });
  }

  async userLikePost(userId: number, postId: number): Promise<boolean> {
    const like = await this.prisma.like.findFirst({
      where: {
        postId,
        userId,
      },
    });
    return !!like;
  }
}
