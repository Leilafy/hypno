const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding database...');

  // 1. Clean DB
  await prisma.admin.deleteMany();
  await prisma.whitelistApplication.deleteMany();
  await prisma.event.deleteMany();
  await prisma.artist.deleteMany();
  await prisma.mix.deleteMany();
  await prisma.galleryItem.deleteMany();
  await prisma.newsletterSubscriber.deleteMany();
  await prisma.setting.deleteMany();

  // 2. Create Admin
  const passwordHash = bcrypt.hashSync('hypno12345', 10);
  const admin = await prisma.admin.create({
    data: {
      email: 'admin@hypnoevent.com',
      passwordHash
    }
  });
  console.log('Created admin user:', admin.email);

  // 3. Create Sample Events
  const date1 = new Date();
  date1.setDate(date1.getDate() + 14); // 2 weeks out
  date1.setHours(22, 0, 0, 0);

  const date2 = new Date();
  date2.setDate(date2.getDate() + 30); // 1 month out
  date2.setHours(21, 0, 0, 0);

  const date3 = new Date();
  date3.setDate(date3.getDate() + 45); // 1.5 months out
  date3.setHours(23, 0, 0, 0);

  const event1 = await prisma.event.create({
    data: {
      slug: 'afro-mystique-lara-beach',
      titleTr: 'AFRO MYSTIQUE',
      titleEn: 'AFRO MYSTIQUE',
      titleRu: 'АФРО МИСТИК',
      descriptionTr: 'Antalya Lara sahilinin gizemli atmosferinde, afro house ve tribal ritimlerin birleştiği hipnotik bir gece. Jean Marin ve konuk perküsyon sanatçılarının canlı şovuyla transa geçmeye hazır olun.',
      descriptionEn: 'A hypnotic night blending afro house and tribal beats in the mysterious Lara Beach atmosphere. Prepare to enter a trance state with Jean Marin and live percussion.',
      descriptionRu: 'Гипнотическая ночь, сочетающая афро-хаус и трайбл-ритмы в загадочной атмосфере пляжа Лара. Приготовьтесь войти в транс с Жаном Марином и живой перкуссией.',
      venueTr: 'Secret Beach Club',
      venueEn: 'Secret Beach Club',
      venueRu: 'Секретный Пляжный Клуб',
      address: 'Lara Beach 5. Oba, Muratpaşa',
      city: 'Antalya',
      date: date1,
      imageUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80',
      lineUp: 'Jean Marin, percussionists, live performance',
      capacity: 350,
      isPublished: true
    }
  });

  const event2 = await prisma.event.create({
    data: {
      slug: 'techno-vortex-industrial-hall',
      titleTr: 'TECHNO VORTEX',
      titleEn: 'TECHNO VORTEX',
      titleRu: 'ТЕХНО ВОРТЕКС',
      descriptionTr: 'Derin, karanlık ve sürükleyici techno ritimleriyle dolu endüstriyel bir serüven. Kusursuz ses sistemi ve hipnotik görsel şovlarla sınırları zorlayacağımız bu geceyi kaçırmayın.',
      descriptionEn: 'An industrial journey packed with deep, dark, and driving techno beats. Do not miss this boundary-pushing event featuring custom visual shows.',
      descriptionRu: 'Индустриальное приключение, наполненное глубокими, темными и драйвовыми техно-ритмами. Не пропустите это событие, расширяющее границы, с кастомными визуальными шоу.',
      venueTr: 'Industrial Hall',
      venueEn: 'Industrial Hall',
      venueRu: 'Индустриальный Зал',
      address: 'Organize Sanayi Bölgesi 2. Kısım',
      city: 'Antalya',
      date: date2,
      imageUrl: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=800&q=80',
      lineUp: 'Jean Marin, guest DJ, modular live set',
      capacity: 500,
      isPublished: true
    }
  });

  const event3 = await prisma.event.create({
    data: {
      slug: 'tribal-eclipse-cliff-side',
      titleTr: 'TRIBAL ECLIPSE',
      titleEn: 'TRIBAL ECLIPSE',
      titleRu: 'ТРАЙБЛ ЭКЛИПС',
      descriptionTr: 'Falezlerin Akdeniz ile buluştuğu noktada, yıldızların altında gerçekleştirilecek özel bir tribal house gecesi. Sınırlı sayıda whitelist onaylı misafire açık olan bu törene başvurun.',
      descriptionEn: 'An exclusive tribal house gathering under the stars, right where the cliffs meet the Mediterranean. Apply for this limited whitelist event.',
      descriptionRu: 'Эксклюзивная вечеринка в стиле трайбл-хаус под звездами, прямо там, где скалы встречаются со Средиземным морем. Подайте заявку на этот закрытый вайтлист.',
      venueTr: 'Cliff Side Deck',
      venueEn: 'Cliff Side Deck',
      venueRu: 'Палуба на скале',
      address: 'Fener Mahallesi Falez Yolu',
      city: 'Antalya',
      date: date3,
      imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
      lineUp: 'Jean Marin, DJ, tribal drummers live',
      capacity: 200,
      isPublished: true
    }
  });
  
  console.log('Created sample events:', event1.titleTr, event2.titleTr, event3.titleTr);

  // 4. Create Sample Artists
  const artist1 = await prisma.artist.create({
    data: {
      name: 'ARAMIS',
      imageUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=400&q=80',
      bioTr: 'Afro ve tribal house sahnesinin dinamik ismi Aramis, perküsif elementleri elektronik kompozisyonlarla buluşturur.',
      bioEn: 'Aramis, a dynamic name in the Afro and tribal house scene, blends percussive elements with electronic compositions.',
      bioRu: 'Арамис, динамичное имя на сцене афро и трайбл хауса, сочетает перкуссионные элементы с электронными композициями.',
      links: JSON.stringify({ soundcloud: 'https://soundcloud.com', instagram: 'https://instagram.com' }),
      order: 1
    }
  });

  const artist2 = await prisma.artist.create({
    data: {
      name: 'SERENA',
      imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      bioTr: 'Deep progressive techno alanında derin bas yürüyüşleri ve atmosferik melodileriyle kitleleri büyüleyen Serena.',
      bioEn: 'Serena captivates crowds with deep basslines and atmospheric melodies in deep progressive techno.',
      bioRu: 'Серена очаровывает толпу глубокими басовыми линиями и атмосферными мелодиями в стиле дип-прогрессив-техно.',
      links: JSON.stringify({ soundcloud: 'https://soundcloud.com', instagram: 'https://instagram.com' }),
      order: 2
    }
  });
  console.log('Created sample artists:', artist1.name, artist2.name);

  // 5. Create Sample Mixes
  const mix1 = await prisma.mix.create({
    data: {
      title: 'HYPNO RADIO SESSION 01 - JEAN MARIN',
      platform: 'SOUNDCLOUD',
      embedUrl: 'https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/499311684&color=%23ff5500&auto_play=false&hide_related=false&show_comments=true&show_user=true&show_reposts=false&show_teaser=true'
    }
  });

  const mix2 = await prisma.mix.create({
    data: {
      title: 'JEAN MARIN LIVE AT CAPE SYNDRA',
      platform: 'YOUTUBE',
      embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
    }
  });
  console.log('Created sample mixes:', mix1.title, mix2.title);

  // 6. Create Whitelist Applications
  const crypto = require('crypto');
  const SECRET = process.env.TICKET_SECRET || 'hypno-event-secret-signature-for-qr-tickets-2026';
  
  function signTicket(appId) {
    const hmac = crypto.createHmac('sha256', SECRET);
    hmac.update(appId);
    return `${appId}.${hmac.digest('hex')}`;
  }

  // Pre-approved whitelist applicant
  const app1 = await prisma.whitelistApplication.create({
    data: {
      code: 'HYP-TEST-GOOD',
      eventId: event1.id,
      firstName: 'Demir',
      lastName: 'Kaya',
      email: 'demir@example.com',
      phone: '+90 532 111 22 33',
      instagram: 'demirkaya',
      locale: 'tr',
      guestCount: 2,
      note: 'VIP giriş talep ediyoruz.',
      status: 'APPROVED',
      checkedIn: false
    }
  });

  // Calculate and store signature token
  await prisma.whitelistApplication.update({
    where: { id: app1.id },
    data: { qrCodeToken: signTicket(app1.id) }
  });

  // Pending whitelist applicant
  const app2 = await prisma.whitelistApplication.create({
    data: {
      code: 'HYP-TEST-PEND',
      eventId: event1.id,
      firstName: 'Anna',
      lastName: 'Smith',
      email: 'anna@example.com',
      phone: '+1 555 987 6543',
      instagram: 'annasmith',
      locale: 'en',
      guestCount: 0,
      status: 'PENDING',
      checkedIn: false
    }
  });
  
  console.log('Created sample whitelist applications:', app1.firstName, app2.firstName);
  console.log('Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
