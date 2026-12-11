import bcrypt from 'bcryptjs';
import { prisma } from './config/database';

async function main() {
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const userPassword = await bcrypt.hash('User@123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@incubyte.co' },
    update: {},
    create: {
      name: 'Event Admin',
      email: 'admin@incubyte.co',
      passwordHash: adminPassword,
      role: 'admin',
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@incubyte.co' },
    update: {},
    create: {
      name: 'Demo Attendee',
      email: 'user@incubyte.co',
      passwordHash: userPassword,
      role: 'user',
    },
  });

  const daysFromNow = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(18, 30, 0, 0);
    return d;
  };

  const sampleEvents = [
    {
      eventCode: 'CONF-2027-AHM',
      name: 'Software Craftsmanship & XP Summit',
      description: 'Deep dives into TDD, clean architecture, pair programming, and AI-augmented engineering.',
      venue: 'Science City Auditorium, Ahmedabad',
      category: 'conference',
      dateTime: daysFromNow(14),
      ticketPrice: 1499,
      seatsAvailable: 120,
    },
    {
      eventCode: 'CONC-2027-PUN',
      name: 'Indie Echoes Live in Concert',
      description: 'An evening of acoustic indie rock and synth-pop under the stars.',
      venue: 'Mahalakshmi Lawns, Pune',
      category: 'concert',
      dateTime: daysFromNow(7),
      ticketPrice: 899,
      seatsAvailable: 65,
    },
    {
      eventCode: 'SPRT-2027-MUM',
      name: 'Premier T20 Night Clash',
      description: 'High-stakes floodlit T20 cricket showdown with fan zone access.',
      venue: 'Wankhede Stadium, Mumbai',
      category: 'sports',
      dateTime: daysFromNow(21),
      ticketPrice: 2200,
      seatsAvailable: 200,
    },
    {
      eventCode: 'THTR-2027-BLR',
      name: 'The Glass Menagerie — Stage Revival',
      description: 'Critically acclaimed contemporary theatre production.',
      venue: 'Ranga Shankara, Bengaluru',
      category: 'theatre',
      dateTime: daysFromNow(10),
      ticketPrice: 650,
      seatsAvailable: 40,
    },
    {
      eventCode: 'CONF-2027-DEV',
      name: 'Full-Stack AI Builders Meetup',
      description: 'Hands-on talks on TypeScript, MCP, agent evals, and production RAG.',
      venue: '91springboard, Pune',
      category: 'conference',
      dateTime: daysFromNow(4),
      ticketPrice: 399,
      seatsAvailable: 8,
    },
  ];

  for (const ev of sampleEvents) {
    await prisma.event.upsert({
      where: { eventCode: ev.eventCode },
      update: {},
      create: ev,
    });
  }

  console.log('Database seeded successfully.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
