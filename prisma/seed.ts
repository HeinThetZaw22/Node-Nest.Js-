import { faker } from '@faker-js/faker';
import { Post, PrismaClient, User } from '../generated/prisma';

const prisma = new PrismaClient();

async function main() {
  // Create 10 users
  const users: User[] = [];
  for (let i = 0; i < 10; i++) {
    const user = await prisma.user.create({
      data: {
        name: faker.person.fullName(),
        email: faker.internet.email(),
        bio: faker.lorem.sentence(),
        avatar: faker.image.avatar(),
        password: faker.internet.password(),
        hashedRefreshToken: faker.string.uuid(),
        role: 'USER',
      },
    });
    users.push(user);
  }

  console.log(`✅ Created ${users.length} users.`);

  // Create 40 posts randomly assigned to users
  const posts: Post[] = [];
  for (let i = 0; i < 40; i++) {
    const post = await prisma.post.create({
      data: {
        title: faker.lorem.sentence(),
        slug: faker.lorem.slug(),
        content: faker.lorem.paragraphs(3),
        thumbnail: faker.image.url(),
        published: faker.datatype.boolean(),
        author: {
          connect: { id: users[Math.floor(Math.random() * users.length)].id },
        },
      },
    });
    posts.push(post);
  }

  console.log(`✅ Created ${posts.length} posts.`);

  // For each post, create 10 comments from random users
  let commentCount = 0;
  for (const post of posts) {
    for (let i = 0; i < 10; i++) {
      await prisma.comment.create({
        data: {
          content: faker.lorem.sentences(2),
          post: { connect: { id: post.id } },
          author: {
            connect: { id: users[Math.floor(Math.random() * users.length)].id },
          },
        },
      });
      commentCount++;
    }
  }

  console.log(`✅ Created ${commentCount} comments.`);
}

main()
  .then(async () => {
    console.log('🌱 Seed completed successfully!');
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
