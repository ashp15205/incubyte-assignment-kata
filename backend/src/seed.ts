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
      eventCode: 'KATA-CONF-2027',
      name: 'Software Craftsmanship & XP Sabha',
      description: 'Deep dives into TDD, Red-Green-Refactor katas, pair programming, and AI-augmented engineering craft.',
      venue: 'Science City Auditorium, Ahmedabad',
      category: 'conference',
      dateTime: daysFromNow(14),
      ticketPrice: 1499,
      seatsAvailable: 120,
    },
    {
      eventCode: 'RAGA-CONC-2027',
      name: 'Raga & Indie Echoes — Live Mehfil',
      description: 'An open-air evening blending Hindustani classical fusion and indie acoustic sets.',
      venue: 'Mahalakshmi Lawns, Pune',
      category: 'concert',
      dateTime: daysFromNow(7),
      ticketPrice: 899,
      seatsAvailable: 65,
    },
    {
      eventCode: 'CRIC-SPRT-2027',
      name: 'Premier T20 Night Clash',
      description: 'High-stakes floodlit T20 cricket showdown under the Mumbai skyline.',
      venue: 'Wankhede Stadium, Mumbai',
      category: 'sports',
      dateTime: daysFromNow(21),
      ticketPrice: 2200,
      seatsAvailable: 200,
    },
    {
      eventCode: 'NATYA-THTR-2027',
      name: 'Natya Manch — Contemporary Stage Revival',
      description: 'Critically acclaimed bilingual theatre production celebrating Indian storytelling.',
      venue: 'Ranga Shankara, Bengaluru',
      category: 'theatre',
      dateTime: daysFromNow(10),
      ticketPrice: 650,
      seatsAvailable: 40,
    },
    {
      eventCode: 'DEV-BUILD-2027',
      name: 'Bharat Full-Stack & AI Builders Meetup',
      description: 'Hands-on talks on TypeScript, MCP, agent evals, and deterministic software engineering.',
      venue: '91springboard, Koregaon Park, Pune',
      category: 'conference',
      dateTime: daysFromNow(4),
      ticketPrice: 399,
      seatsAvailable: 6,
    },
    {
      eventCode: 'JAI-FEST-2027',
      name: 'Jaipur Folk & Sufi Twilight Session',
      description: 'Intimate courtyard concert featuring Manganiyar folk ensembles and Sufi qawwali.',
      venue: 'Jawahar Kala Kendra, Jaipur',
      category: 'concert',
      dateTime: daysFromNow(18),
      ticketPrice: 1100,
      seatsAvailable: 0,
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
