import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Admin password must be provided via environment variable — never hardcode secrets
  const adminPassword = process.env.ADMIN_SEED_PASSWORD;
  if (!adminPassword) {
    console.error('ERROR: ADMIN_SEED_PASSWORD environment variable is required.');
    console.error('Usage: ADMIN_SEED_PASSWORD="YourPassphrase" npx ts-node scripts/seed.ts');
    process.exit(1);
  }

  // Create admin user with provided passphrase (bcrypt cost 12)
  const hashedPassword = await bcrypt.hash(adminPassword, 12);
  await prisma.user.upsert({
    where: { email: 'admin@smpfineart.com' },
    update: { password: hashedPassword },
    create: {
      email: 'admin@smpfineart.com',
      password: hashedPassword,
      name: 'Susan Peters',
      role: 'admin',
    },
  });

  // Create main gallery
  const mainGallery = await prisma.gallery.upsert({
    where: { slug: 'portraits' },
    update: {},
    create: {
      name: 'Portraits',
      description: 'A collection of portrait paintings capturing people in the context of place and event',
      slug: 'portraits',
      order: 1,
      isPublished: true,
    },
  });

  const landscapeGallery = await prisma.gallery.upsert({
    where: { slug: 'landscapes' },
    update: {},
    create: {
      name: 'Landscapes',
      description: 'Paintings inspired by nature and the feeling you get after spending time outdoors',
      slug: 'landscapes',
      order: 2,
      isPublished: true,
    },
  });

  // Create sample artworks with real images from the original site
  const artworks = [
    {
      title: 'Girl in White Dress',
      description: 'A portrait capturing the innocence and grace of youth',
      medium: 'Oil',
      dimensions: '16x20"',
      year: '2020',
      galleryId: mainGallery.id,
      isFeatured: true,
      imageUrl: '/artwork/girl-in-white-dress.jpg',
    },
    {
      title: 'Portrait of Edward G Marshall',
      description: 'A distinguished portrait commission',
      medium: 'Oil',
      dimensions: '18x24"',
      year: '2019',
      galleryId: mainGallery.id,
      isFeatured: true,
      imageUrl: '/artwork/portrait-edward-marshall.jpg',
    },
    {
      title: 'Commitment',
      description: 'A painting capturing a moment of dedication and resolve at a wedding ceremony',
      medium: 'Oil',
      dimensions: '14x18"',
      year: '2020',
      galleryId: mainGallery.id,
      isFeatured: false,
      imageUrl: '/artwork/commitment.jpg',
    },
    {
      title: 'At Play',
      description: 'Capturing the joy and energy of a child at play',
      medium: 'Oil',
      dimensions: '16x20"',
      year: '2020',
      galleryId: mainGallery.id,
      isFeatured: true,
      imageUrl: '/artwork/at-play.jpg',
    },
    {
      title: 'Charcoal of The Greendeers',
      description: 'A charcoal portrait study of a wedding couple',
      medium: 'Charcoal',
      dimensions: '16x20"',
      year: '2019',
      galleryId: mainGallery.id,
      isFeatured: false,
      imageUrl: '/artwork/charcoal-greendeers.jpg',
    },
    {
      title: 'A Tudor Welcome',
      description: 'A portrait scene set in a Tudor-style environment',
      medium: 'Oil',
      dimensions: '24x30"',
      year: '2019',
      galleryId: mainGallery.id,
      isFeatured: false,
      imageUrl: '/artwork/tudor-welcome.jpg',
    },
    {
      title: 'Wedding Portrait',
      description: 'A celebratory portrait capturing a special occasion',
      medium: 'Oil',
      dimensions: '18x24"',
      year: '2020',
      galleryId: mainGallery.id,
      isFeatured: false,
      imageUrl: '/artwork/wedding-portrait.jpg',
    },
    {
      title: 'After an Evening Storm on the Shore of Cape Cod Bay',
      description: 'Capturing the serene beauty of Cape Cod Bay after a storm',
      medium: 'Oil',
      dimensions: '18x24"',
      year: '2021',
      galleryId: landscapeGallery.id,
      isFeatured: true,
      imageUrl: '/artwork/evening-storm-cape-cod.jpg',
    },
    {
      title: 'Immerse in Nature',
      description: 'A painting of a figure immersed among springtime Bluebells in Southwest England',
      medium: 'Oil',
      dimensions: '24x30"',
      year: '2021',
      galleryId: landscapeGallery.id,
      isFeatured: true,
      imageUrl: '/artwork/immerse-in-nature.jpg',
    },
    {
      title: 'First Encounter',
      description: 'A landscape capturing the magic of discovery in nature',
      medium: 'Oil',
      dimensions: '18x24"',
      year: '2020',
      galleryId: landscapeGallery.id,
      isFeatured: true,
      imageUrl: '/artwork/first-encounter.jpg',
    },
    {
      title: 'Summer Day',
      description: 'Capturing the warmth and light of a summer day',
      medium: 'Oil',
      dimensions: '16x20"',
      year: '2020',
      galleryId: landscapeGallery.id,
      isFeatured: false,
      imageUrl: '/artwork/toddler-summer-plaid.jpg',
    },
  ];

  for (const artwork of artworks) {
    const artId = `seed-${artwork.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    await prisma.artwork.upsert({
      where: { id: artId },
      update: { imageUrl: artwork.imageUrl },
      create: {
        id: artId,
        title: artwork.title,
        description: artwork.description,
        medium: artwork.medium,
        dimensions: artwork.dimensions,
        year: artwork.year,
        galleryId: artwork.galleryId,
        isFeatured: artwork.isFeatured,
        imageUrl: artwork.imageUrl,
        isPublic: true,
        isAvailable: true,
      },
    });
  }

  // Update legacy artworks that may still exist from old seeds
  const legacyUpdates = [
    { id: 'seed-toddler-in-summer-plaid', imageUrl: '/artwork/gallery-02.jpg' },
    { id: 'seed-tonbridge-toddler', imageUrl: '/artwork/gallery-03.jpg' },
    { id: 'seed-portlander', imageUrl: '/artwork/gallery-04.jpg' },
    { id: 'seed-blueberry-bog-skate', imageUrl: '/artwork/gallery-05.jpg' },
    { id: 'seed-way-to-alden-iowa', imageUrl: '/artwork/gallery-06.jpg' },
  ];
  for (const update of legacyUpdates) {
    await prisma.artwork.updateMany({
      where: { id: update.id, imageUrl: { contains: 'gallery-01' } },
      data: { imageUrl: update.imageUrl },
    });
  }

  // Clean up any remaining broken placeholder URLs
  await prisma.artwork.updateMany({
    where: {
      imageUrl: { contains: 'unleash-gods-dream.com' },
    },
    data: {
      imageUrl: '/artwork/gallery-01.jpg',
    },
  });

  // Create page content
  await prisma.pageContent.upsert({
    where: { page: 'home' },
    update: {},
    create: {
      page: 'home',
      content: JSON.stringify({
        hero: {
          title: 'Welcome to SMP Fine Art',
          subtitle: 'Classical Oil Paintings by Susan M Pommrehn',
          description:
            'Capturing moments, emotions, and the essence of place through portraiture and landscape painting.',
        },
      }),
    },
  });

  await prisma.pageContent.upsert({
    where: { page: 'about' },
    update: {},
    create: {
      page: 'about',
      content: JSON.stringify({
        title: 'About the Artist',
        subtitle: 'Susan M Pommrehn',
        bio: `To convey an intuition, impression or feeling in a painting for others to view is what inspires me to make art. It is also what motivated me to become a Civil Engineer: to be able to take an idea, form a design or plan, and ultimately see it built. Creating something tangible from an idea which others can use or interpret is satisfying.\n\nI am inspired by that feeling you get after you spend time in nature. I attempt to capture that feeling in oil painting. This approach places subjects among their environment, whether it's springtime Bluebells in Southwest England or the rugged beauty of the Oregon Coast.\n\nAs a Juried Artist with the Cape Cod Art Association in Oil, Charcoal, and Photography, I most enjoy painting people in the context of place or event. I feel that when we are at play, we are most ourselves - we can engross ourselves in our own world of ideas, actions, and feelings.\n\nMy diverse background includes serving as the Light Rail Transit Coordinator for Hennepin County and Ramsey County, Minnesota, and as the first licensed Professional Engineer hired by Barnstable County. This experience in shaping communities and understanding people and place deeply influences my artistic perspective.`,
      }),
    },
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
