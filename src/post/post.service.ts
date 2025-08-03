import { Injectable, UnauthorizedException } from '@nestjs/common';
import { CreatePostInput } from './dto/create-post.input';
import { UpdatePostInput } from './dto/update-post.input';
import { PrismaService } from 'src/prisma/prisma.service';
import { DEFAULT_PAGE_SIZE } from 'src/constants';

@Injectable()
export class PostService {
  constructor(private prisma: PrismaService) {}

  async findAll({
    skip = 0,
    take = DEFAULT_PAGE_SIZE,
  }: {
    skip?: number;
    take?: number;
  }) {
    return await this.prisma.post.findMany({
      skip,
      take,
    });
  }

  async findOne(id: number) {
    return await this.prisma.post.findUnique({
      where: { id },
      include: {
        author: true,
        tags: true,
      },
    });
  }

  async count() {
    return await this.prisma.post.count();
  }

  async getUserPosts({
    userId,
    skip = 0,
    take = DEFAULT_PAGE_SIZE,
  }: {
    userId: number;
    skip?: number;
    take?: number;
  }) {
    return await this.prisma.post.findMany({
      where: {
        authorId: userId,
      },
      select: {
        id: true,
        title: true,
        content: true,
        slug: true,
        published: true,
        thumbnail: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            comments: true,
            likes: true,
          },
        },
      },
      skip,
      take,
    });
  }

  async getUserPostsCount(userId: number) {
    return await this.prisma.post.count({
      where: {
        authorId: userId,
      },
    });
  }

  async createPost({
    createPostInput,
    authorId,
  }: {
    createPostInput: CreatePostInput;
    authorId: number;
  }) {
    return await this.prisma.post.create({
      data: {
        ...createPostInput,
        author: {
          connect: {
            id: authorId,
          },
        },
        tags: {
          connectOrCreate: createPostInput.tags.map((tag) => ({
            where: { name: tag },
            create: {
              name: tag,
            },
          })),
        },
      },
    });
  }

  async updatePost({
    updatePostInput,
    userId,
  }: {
    updatePostInput: UpdatePostInput;
    userId: number;
  }) {
    const { postId, tags, ...rest } = updatePostInput;

    const existingPost = await this.prisma.post.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });

    if (!existingPost || existingPost.authorId !== userId) {
      throw new UnauthorizedException();
    }

    const tagUpdate =
      tags && tags.length > 0
        ? {
            tags: {
              set: [],
              connectOrCreate: tags.map((tag) => ({
                where: { name: tag },
                create: { name: tag },
              })),
            },
          }
        : {};

    const updatedPost = await this.prisma.post.update({
      where: { id: postId },
      data: {
        ...rest,
        ...tagUpdate,
      },
    });

    return updatedPost;
  }

  async deletePost({ postId, userId }: { postId: number; userId: number }) {
    const existingPost = await this.prisma.post.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });

    if (!existingPost || existingPost.authorId !== userId) {
      throw new UnauthorizedException();
    }

    const result = await this.prisma.post.delete({
      where: {
        id: postId,
        authorId: userId,
      },
    });

    return !!result;
  }
}
