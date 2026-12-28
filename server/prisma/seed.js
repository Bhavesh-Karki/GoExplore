import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const seedPackages = [
  {
    name: 'Bali Paradise Getaway',
    description:
      'Experience the perfect blend of culture, beaches, and adventure in beautiful Bali. Includes temple visits, beach activities, and traditional cuisine.',
    price: 114560,
    duration: '6 Days / 5 Nights',
    category: 'Beach',
    featured: true,
    image:
      'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    rating: 5,
    location: 'Bali, Indonesia',
  },
  {
    name: 'Swiss Alps Adventure',
    description:
      'Discover the majestic Swiss Alps with guided hiking tours, cable car experiences, and cozy mountain chalet accommodations.',
    price: 167475,
    duration: '7 Days / 6 Nights',
    category: 'Adventure',
    featured: true,
    image:
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    rating: 4,
    location: 'Interlaken, Switzerland',
  },
  {
    name: 'Tokyo Urban Explorer',
    description:
      'Immerse yourself in the vibrant culture of Tokyo with guided tours of historic temples, modern districts, and authentic sushi experiences.',
    price: 141018,
    duration: '5 Days / 4 Nights',
    category: 'City',
    featured: true,
    image:
      'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?q=80&w=2071&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    rating: 5,
    location: 'Tokyo, Japan',
  },
  {
    name: 'Santorini Sunset Cruise',
    description:
      'Sail around the stunning Greek islands with luxury yacht accommodations, private beach access, and breathtaking sunset views.',
    price: 220390,
    duration: '5 Days / 4 Nights',
    category: 'Luxury',
    featured: true,
    image:
      'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    rating: 5,
    location: 'Santorini, Greece',
  },
  {
    name: 'Machu Picchu Trek',
    description:
      'Embark on an unforgettable journey to the ancient Incan citadel with expert guides, comfortable camping, and stunning mountain vistas.',
    price: 149837,
    duration: '6 Days / 5 Nights',
    category: 'Adventure',
    featured: true,
    image:
      'https://images.unsplash.com/photo-1587595431973-160d0d94add1?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    rating: 4,
    location: 'Cusco, Peru',
  },
  {
    name: 'Safari Adventure Kenya',
    description:
      'Experience the wild beauty of Africa with guided safari tours, luxury tent accommodations, and close encounters with wildlife.',
    price: 255667,
    duration: '7 Days / 6 Nights',
    category: 'Wildlife',
    featured: true,
    image:
      'https://images.unsplash.com/photo-1549366021-9f761d450615?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    rating: 5,
    location: 'Masai Mara, Kenya',
  },
  {
    name: 'Maldives Overwater Retreat',
    description:
      'Unwind in a private overwater villa surrounded by crystal-clear turquoise lagoons, coral reefs, and serene ocean sunsets.',
    price: 289000,
    duration: '5 Days / 4 Nights',
    category: 'Luxury',
    featured: false,
    image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?q=80&w=1965&auto=format&fit=crop',
    rating: 5,
    location: 'Malé, Maldives',
  },
  {
    name: 'Paris Art & Lights Tour',
    description:
      'Explore world-famous museums, romantic riverside cafés, and iconic landmarks including the Eiffel Tower and Montmartre.',
    price: 158500,
    duration: '5 Days / 4 Nights',
    category: 'Culture',
    featured: false,
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=2073&auto=format&fit=crop',
    rating: 5,
    location: 'Paris, France',
  },
  {
    name: 'Dubai Desert & Skyline',
    description:
      'Combine golden desert dune safaris with futuristic architecture, waterfront dining, and luxury shopping across Dubai.',
    price: 129900,
    duration: '4 Days / 3 Nights',
    category: 'City',
    featured: false,
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=2070&auto=format&fit=crop',
    rating: 4,
    location: 'Dubai, UAE',
  },
  {
    name: 'Kyoto Heritage Escape',
    description:
      'Walk through serene bamboo groves, historic wooden geisha districts, and centuries-old shrines with a local cultural guide.',
    price: 136200,
    duration: '5 Days / 4 Nights',
    category: 'Culture',
    featured: false,
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=2070&auto=format&fit=crop',
    rating: 5,
    location: 'Kyoto, Japan',
  },
  {
    name: 'Phuket Island Hopping',
    description:
      'Cruise past limestone cliffs, snorkel in emerald bays, and enjoy vibrant night markets on Thailand\'s tropical southern coast.',
    price: 78400,
    duration: '5 Days / 4 Nights',
    category: 'Beach',
    featured: false,
    image: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?q=80&w=2039&auto=format&fit=crop',
    rating: 4,
    location: 'Phuket, Thailand',
  },
  {
    name: 'Amalfi Coast Roadtrip',
    description:
      'Drive along cliffside Mediterranean villages, savor fresh coastal cuisine, and relax by sunlit pebble coves in southern Italy.',
    price: 194500,
    duration: '6 Days / 5 Nights',
    category: 'Culture',
    featured: false,
    image: 'https://images.unsplash.com/photo-1533587851505-d119e13fa0d7?q=80&w=2070&auto=format&fit=crop',
    rating: 5,
    location: 'Amalfi, Italy',
  },
];

const seedDestinations = [
  { name: 'Bali, Indonesia', flag: '🇮🇩', popular: true },
  { name: 'Tokyo, Japan', flag: '🇯🇵', popular: true },
  { name: 'Santorini, Greece', flag: '🇬🇷', popular: true },
  { name: 'Switzerland', flag: '🇨🇭', popular: false },
  { name: 'Peru', flag: '🇵🇪', popular: false },
  { name: 'Kenya', flag: '🇰🇪', popular: false },
  { name: 'Thailand', flag: '🇹🇭', popular: false },
  { name: 'Italy', flag: '🇮🇹', popular: false },
];

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@goexplore.example').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';
  const adminName = process.env.ADMIN_NAME || 'GoExplore Admin';

  const adminPasswordHash = await bcrypt.hash(adminPassword, 12);
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: 'ADMIN', name: adminName },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      bio: 'Administrator managing GoExplore trips, destinations, bookings, and user access.',
    },
  });

  const clientEmail = 'client@goexplore.example';
  const clientPasswordHash = await bcrypt.hash('Client@123', 12);
  await prisma.user.upsert({
    where: { email: clientEmail },
    update: {},
    create: {
      name: 'Monkey Magic',
      email: clientEmail,
      passwordHash: clientPasswordHash,
      role: 'CLIENT',
      avatarUrl:
        'https://imgs.search.brave.com/zbleVWffyy4PQ4KGG73ZGjuphdmY3BapVAC2r-i3ip8/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9saWZl/b2Z5b3V0dWJlci5j/b20vd3AtY29udGVu/dC91cGxvYWRzLzIw/MjMvMDMvTW9ua2V5/LU1hZ2ljLVlvdVR1/YmUtMTAyNHg1NzYu/anBn',
      bio: 'I explore the world on a budget, uncover hidden gems, and travel smart.',
    },
  });

  for (const dest of seedDestinations) {
    await prisma.destination.upsert({
      where: { name: dest.name },
      update: { flag: dest.flag, popular: dest.popular },
      create: dest,
    });
  }

  const existingPackageCount = await prisma.package.count();
  if (existingPackageCount === 0) {
    await prisma.package.createMany({
      data: seedPackages.map((pkg) => ({
        ...pkg,
        createdById: admin.id,
      })),
    });
  }

  console.log('Seed complete:');
  console.log(`  Admin:  ${adminEmail} / ${adminPassword}`);
  console.log(`  Client: ${clientEmail} / Client@123`);
  console.log(`  Packages in DB:     ${await prisma.package.count()}`);
  console.log(`  Destinations in DB: ${await prisma.destination.count()}`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
