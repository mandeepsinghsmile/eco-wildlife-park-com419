import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'database.db');

const db = new Database(DB_PATH);

// Enable WAL mode for performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS habitats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT NOT NULL,
    long_description TEXT NOT NULL,
    theme_color TEXT NOT NULL,
    image_url TEXT NOT NULL,
    icon TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS exhibits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    habitat_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('animal','experience','adventure')),
    image_url TEXT NOT NULL,
    FOREIGN KEY (habitat_id) REFERENCES habitats(id)
  );

  CREATE TABLE IF NOT EXISTS faq (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    category TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS contact_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    long_description TEXT NOT NULL,
    category TEXT NOT NULL CHECK(category IN ('wildlife_festival','conservation_workshop','safari','guest_speaker','family_activity')),
    event_date TEXT NOT NULL,
    year INTEGER NOT NULL,
    habitat_id INTEGER,
    image_url TEXT NOT NULL,
    is_featured INTEGER DEFAULT 0,
    FOREIGN KEY (habitat_id) REFERENCES habitats(id)
  );
`);

// Seed only if tables are empty
const habitatCount = db.prepare('SELECT COUNT(*) as cnt FROM habitats').get();
if (habitatCount.cnt === 0) {

  // Habitats
  const insertHabitat = db.prepare(`
    INSERT INTO habitats (name, slug, description, long_description, theme_color, image_url, icon)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const habitats = [
    ['Rainforest Canopy', 'rainforest-canopy',
      'Immerse yourself in a lush tropical paradise teeming with exotic birds, primates, and hidden jungle trails.',
      'Step beneath the towering canopy of our Rainforest Canopy habitat — a living, breathing world of colour and sound. Winding boardwalk paths lead you past cascading waterfalls, through dense fern groves, and into clearings where rare toucans and macaws call out overhead. Our team of expert naturalists are on hand to share fascinating stories about the plants and animals that call this vibrant ecosystem home.',
      '#2d6a4f', '/images/rainforest.jpg', '🌿'],

    ['Savannah Plains', 'savannah-plains',
      'Witness the majesty of Africa\'s open grasslands — home to lions, giraffes, zebras, and roaming elephant herds.',
      'The sweeping golden grasslands of our Savannah Plains stretch as far as the eye can see. Board our open-top safari vehicle and venture into the heart of this iconic landscape, where giraffes graze lazily in the afternoon sun and prides of lions rest in the dappled shade. As dusk approaches, witness the dramatic spectacle of elephant families making their way to the watering hole.',
      '#e9c46a', '/images/savannah.jpg', '🦁'],

    ['Reptile World', 'reptile-world',
      'Encounter ancient reptiles up close — from mighty Nile crocodiles to the glittering scales of king cobras.',
      'Enter the realm of scales, slither, and ancient evolutionary marvels. Reptile World is home to over 120 species of reptile, from the mighty Nile crocodile basking under heat lamps to delicate chameleons shifting colour in dappled light. Our climate-controlled glass-fronted enclosures let you get closer than you ever imagined to these extraordinary creatures.',
      '#bc6c25', '/images/reptiles.jpg', '🦎'],

    ['Arctic Tundra', 'arctic-tundra',
      'Brave the icy north — meet polar bears, snowy owls, and arctic foxes in a chillingly beautiful frozen world.',
      'Feel the crisp arctic air as you venture into our breathtaking Arctic Tundra habitat. Purpose-built to replicate the conditions of the far north, this remarkable environment is home to polar bears, arctic foxes, snowy owls, and walruses. Watch as polar bears plunge into their icy pool, or marvel at a snowy owl gliding silently overhead in the carefully controlled twilight zone.',
      '#a8dadc', '/images/arctic.jpg', '🐻‍❄️'],

    ['Ocean Deep', 'ocean-deep',
      'Dive into the mystery of the deep blue — sharks, rays, and bioluminescent creatures await in our vast aquarium.',
      'Descend into the mesmerising world beneath the waves in our spectacular Ocean Deep habitat. Walk through our 18-metre transparent ocean tunnel as sand tiger sharks glide overhead and vast manta rays sweep past. In the Bioluminescence Chamber, witness the magical glow of deep-sea creatures in near darkness — a truly otherworldly experience.',
      '#023e8a', '/images/ocean.jpg', '🦈'],
  ];

  habitats.forEach(h => insertHabitat.run(...h));

  // Exhibits
  const insertExhibit = db.prepare(`
    INSERT INTO exhibits (habitat_id, name, description, type, image_url)
    VALUES (?, ?, ?, ?, ?)
  `);

  const exhibits = [
    // Rainforest Canopy (id=1)
    [1, 'Macaw Meadow', 'A free-flight aviary where vibrant scarlet macaws and blue-and-gold macaws soar overhead, often landing on visitor shoulders.', 'animal', '/images/macaw.jpg'],
    [1, 'Jungle Trek', 'A guided 45-minute boardwalk trail through authentic rainforest vegetation, led by expert naturalists.', 'experience', '/images/jungle-trek.jpg'],
    [1, 'Orangutan Heights', 'Watch our family of Sumatran orangutans navigate their custom-built aerial rope-way high above the canopy floor.', 'animal', '/images/orangutan.jpg'],
    [1, 'Poison Dart Frog Garden', 'A vivarium showcasing over 30 species of brilliantly coloured poison dart frogs from Central and South America.', 'animal', '/images/dartfrog.jpg'],

    // Savannah Plains (id=2)
    [2, 'Lion Pride Lookout', 'Observe a pride of African lions from our fortified glass-fronted observation deck as they roam their vast enclosure.', 'animal', '/images/lion.jpg'],
    [2, 'Giraffe Feeding Platform', 'Hand-feed our resident giraffe herd from an elevated platform — get nose-to-nose with the tallest animals on Earth!', 'experience', '/images/giraffe.jpg'],
    [2, 'Safari Drive', 'Board our open-top land rover for a thrilling 30-minute guided safari through the heart of the plains.', 'adventure', '/images/safari-drive.jpg'],
    [2, 'Elephant Watering Hole', 'Watch our magnificent elephant herd gather at their natural watering hole at dawn and dusk.', 'animal', '/images/elephant.jpg'],

    // Reptile World (id=3)
    [3, 'Crocodile Lagoon', 'Home to four enormous Nile crocodiles in a vast tropical lagoon with underwater viewing panels.', 'animal', '/images/croc.jpg'],
    [3, 'Serpentarium', 'A state-of-the-art serpent house featuring over 40 snake species, from ball pythons to king cobras.', 'animal', '/images/snake.jpg'],
    [3, 'Komodo Kingdom', 'Walk alongside the world\'s largest lizard in our specially designed open-air Komodo dragon habitat.', 'animal', '/images/komodo.jpg'],
    [3, 'Reptile Encounter', 'A 20-minute supervised hands-on session where you can handle selected reptiles with expert guides.', 'experience', '/images/reptile-encounter.jpg'],

    // Arctic Tundra (id=4)
    [4, 'Polar Bear Plunge', 'Watch polar bears swim and dive in their 2-million-litre pool viewed through panoramic underwater windows.', 'animal', '/images/polarbear.jpg'],
    [4, 'Arctic Fox Trail', 'A winding trail through an authentic tundra landscape where playful arctic foxes dart between snowdrifts.', 'animal', '/images/arcticfox.jpg'],
    [4, 'Ice Explorer Experience', 'Don Arctic gear and accompany a ranger into the snowy interior of our climate-controlled tundra zone.', 'adventure', '/images/ice-explorer.jpg'],
    [4, 'Penguin Parade', 'Watch our colony of king penguins on their daily walk — and catch their spectacular feeding session.', 'animal', '/images/penguin.jpg'],

    // Ocean Deep (id=5)
    [5, 'Shark Tunnel', 'Walk through our 18-metre transparent tunnel as sand tiger sharks and reef sharks swim overhead.', 'animal', '/images/shark.jpg'],
    [5, 'Ray Lagoon', 'Wade in shallow warm water alongside graceful cownose and southern stingrays in our open-touch pool.', 'experience', '/images/ray.jpg'],
    [5, 'Bioluminescence Chamber', 'An awe-inspiring dark room filled with glowing jellyfish, dinoflagellates, and deep-sea creatures.', 'experience', '/images/bioluminescence.jpg'],
    [5, 'Dive with Sharks', 'For certified divers, an unforgettable guided dive into our main shark tank with trained dive masters.', 'adventure', '/images/dive.jpg'],
  ];

  exhibits.forEach(e => insertExhibit.run(...e));

  // FAQ
  const insertFaq = db.prepare('INSERT INTO faq (question, answer, category) VALUES (?, ?, ?)');

  const faqs = [
    ['What are your opening hours?', 'We are open every day from 9:00am to 6:00pm, including weekends and bank holidays. Last entry is at 5:00pm.', 'general'],
    ['Where is the park located?', 'We are located at Wildwood Valley, just off the A-12 near the village of Greenfield. Ample free parking is available on site.', 'general'],
    ['Is the park suitable for people with disabilities?', 'Yes! Our park is fully wheelchair accessible. We offer complimentary wheelchair hire at the main entrance and all paths are paved and level. Assistance dogs are always welcome.', 'accessibility'],
    ['Can I bring my own food and drinks?', 'Yes, you are welcome to bring your own food. There are six picnic areas spread throughout the park. We also have three cafés and a restaurant on site.', 'general'],
    ['Are dogs allowed in the park?', 'Guide dogs and assistance dogs are welcome throughout the park. We regret that other dogs cannot be admitted for the safety of our animals.', 'general'],
    ['What age is suitable for children?', 'Our park is perfect for all ages! We have dedicated areas and activities designed specifically for younger visitors, including our interactive Nature Discovery Centre.', 'families'],
    ['How long does a visit typically take?', 'Most visitors spend between 4 and 6 hours with us. We recommend a full day to experience everything the park has to offer.', 'general'],
    ['Is there somewhere to eat?', 'Yes! We have three food outlets: The Savannah Kitchen (restaurant), The Rainforest Café, and the Ocean Bites Snack Bar. All cater for dietary requirements including vegan and gluten-free options.', 'dining'],
    ['Are there educational programmes for schools?', 'Absolutely! We offer bespoke educational programmes aligned with the national curriculum for all Key Stages. Please contact us to arrange a school visit.', 'education'],
    ['What safety measures are in place?', 'All animal enclosures are built to the highest safety standards, regularly inspected by external bodies. Our ranger team is first-aid certified and on patrol throughout the day.', 'safety'],
    ['Is there parking on site?', 'We have over 800 free parking spaces, including designated accessible spaces close to the main entrance. Electric vehicle charging points are also available.', 'general'],
    ['Do you offer annual memberships?', 'We do not currently offer ticketing or memberships on this website. Please visit the park directly or call us for more information.', 'general'],
    ['Can I host an event at the park?', 'Yes! We host corporate events, private parties, and educational days. Please use the contact form on our website to enquire.', 'events'],
    ['What languages do your guides speak?', 'Our guides speak English, Spanish, French, and Mandarin. Audio guides are available in 12 languages at the main entrance.', 'general'],
  ];

  faqs.forEach(f => insertFaq.run(...f));

  // Events
  const insertEvent = db.prepare(`
    INSERT INTO events (title, description, long_description, category, event_date, year, habitat_id, image_url, is_featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const events = [
    // 2026 events
    ['Rainforest Twilight Festival', 'An evening of lantern-lit trails through the rainforest canopy with live music and storytelling.', 'Experience the rainforest like never before as darkness falls and the canopy comes alive. Wind your way along lantern-lit trails as local musicians perform ambient jungle soundscapes. Expert naturalists will guide you through the nocturnal world of our rainforest, revealing creatures that only emerge after dark. Finish the evening with hot chocolate around our central fire pit. Suitable for all ages.', 'wildlife_festival', '2026-07-19', 2026, 1, '/images/rainforest-festival.jpg', 1],
    ['Junior Ranger Day', 'A full day of activities for budding young rangers aged 5-12, including animal feeding and den building.', 'Little ones can become rangers for the day! Children aged 5-12 will be given their official Junior Ranger kit upon arrival, then spend the day completing conservation challenges, learning animal tracking skills, helping with morning feeds, and building a wildlife den in the woodland area. Certificates awarded at the end of the day. Parents welcome to join in or enjoy the park while children participate.', 'family_activity', '2026-08-02', 2026, null, '/images/junior-ranger.jpg', 1],
    ['Predator Night Safari', 'A two-hour after-dark safari through the Savannah Plains, spotting nocturnal predators by spotlight.', 'After the park closes to day visitors, join our expert rangers for an exclusive two-hour night safari across the Savannah Plains. Using specialist spotlights and night-vision equipment, you will observe our predators in their most active period — as nature intended. Watch lions patrol their territory, hyenas circle the watering hole, and leopards move silently through the tall grass. An unforgettable experience for wildlife enthusiasts aged 14+.', 'safari', '2026-09-12', 2026, 2, '/images/night-safari.jpg', 1],
    ['Dr Sarah Chen: Ocean Conservation Talk', 'Renowned marine biologist Dr Sarah Chen presents her decade of research on coral reef restoration.', 'Join us for an unmissable evening with Dr Sarah Chen, one of the world\'s foremost authorities on coral reef ecology. Drawing on ten years of field research across the Indo-Pacific, Dr Chen will discuss the alarming rate of coral bleaching, the innovative restoration techniques her team has pioneered, and how wildlife parks like ours play a vital role in raising public awareness. Q&A session follows the talk. Suitable for ages 14+. Light refreshments provided.', 'guest_speaker', '2026-10-03', 2026, 5, '/images/ocean-talk.jpg', 0],
    ['Arctic Winter Wonderland Weekend', 'A magical two-day winter celebration with ice sculpting, polar animal encounters, and festive activities.', 'As winter arrives, our Arctic Tundra habitat transforms into a spectacular winter wonderland. Over two days, enjoy live ice sculpting demonstrations by international artists, up-close polar bear encounters with our expert keepers, penguin parade viewings, and a dazzling evening light show set against the snowy landscape. Festive food stalls, warming drinks, and arctic-themed crafts for children complete this magical weekend event.', 'wildlife_festival', '2026-12-05', 2026, 4, '/images/arctic-winter.jpg', 1],
    ['Conservation Photography Workshop', 'A hands-on full-day workshop with professional wildlife photographer James Okafor.', 'Award-winning wildlife photographer James Okafor leads this exclusive full-day workshop inside the park. Learn composition techniques, camera settings for fast-moving animals, ethical wildlife photography practices, and post-processing tips. You will have exclusive behind-the-scenes access to several habitats for photography sessions not available to regular visitors. Suitable for all camera types including smartphones. Limited to 16 participants per session.', 'conservation_workshop', '2026-11-08', 2026, null, '/images/photo-workshop.jpg', 0],
    ['Reptile Awareness Day', 'Celebrate the world\'s most misunderstood creatures with talks, demonstrations, and close encounters.', 'Reptiles are among the most misunderstood animals on Earth — and we want to change that! Join us for a full day dedicated to raising awareness about reptile conservation. Our herpetologists will deliver hourly talks in the Serpentarium, there will be live venom extraction demonstrations (safely behind glass!), and our Reptile Encounter sessions will run all day with extended opening. Perfect for curious minds of all ages.', 'conservation_workshop', '2026-07-04', 2026, 3, '/images/reptile-day.jpg', 0],
    ['Family Safari Adventure Day', 'A family-focused safari day with guided vehicle tours, picnic activities, and animal Q&A sessions.', 'Pack up the family for our most popular annual event — the Family Safari Adventure Day! The day kicks off with an exclusive early-morning open-top safari before the park opens to regular visitors. Throughout the day enjoy keeper Q&A sessions, animal enrichment demonstrations, face painting and crafts for children, and a themed family quiz. End the day with a spectacular sunset viewing from the Savannah Lookout Tower.', 'family_activity', '2026-08-23', 2026, 2, '/images/family-safari.jpg', 0],

    // 2025 events (past)
    ['Rainforest Discovery Weekend 2025', 'An immersive weekend exploring the secrets of our tropical rainforest habitat.', 'Our hugely popular Rainforest Discovery Weekend returned in 2025 with even more activities. Visitors enjoyed guided canopy walks, nocturnal insect spotting sessions, and educational talks from conservation experts. The weekend culminated in a spectacular tropical bird display.', 'wildlife_festival', '2025-06-14', 2025, 1, '/images/rainforest-festival.jpg', 0],
    ['Night at the Zoo 2025', 'A magical after-hours event for families, with themed lantern trails and nocturnal animal encounters.', 'Thousands of families enjoyed our Night at the Zoo event in 2025. With lantern-lit trails, nocturnal animal feeding sessions, glow-in-the-dark craft workshops, and live folk music, it was truly a night to remember.', 'family_activity', '2025-10-25', 2025, null, '/images/junior-ranger.jpg', 0],
    ['Arctic Polar Express 2025', 'A winter wonderland celebration with real snow, Arctic animal encounters, and festive cheer.', 'We transformed the Arctic Tundra into a magical winter wonderland in December 2025. Real snow machines, ice sculpture displays, and exclusive polar bear keeper talks made this one of our most memorable events to date.', 'wildlife_festival', '2025-12-06', 2025, 4, '/images/arctic-winter.jpg', 0],
    ['Ocean Deep Night Dive 2025', 'Certified divers explored our shark tank after dark in this exclusive nocturnal dive event.', 'A sold-out evening event in 2025, our Ocean Deep Night Dive gave certified divers the extraordinary experience of our main tank after dark, with special lighting creating an ethereal underwater atmosphere.', 'safari', '2025-09-20', 2025, 5, '/images/dive.jpg', 0],
    ['Wildlife Photography Masterclass 2025', 'A sold-out workshop with photographer Emma Rivers covering wildlife and nature photography fundamentals.', 'In partnership with photographer Emma Rivers, our 2025 photography masterclass welcomed 20 participants for a full day of hands-on learning inside the park. Participants left with stunning portfolio shots and a signed print from Emma herself.', 'conservation_workshop', '2025-05-17', 2025, null, '/images/photo-workshop.jpg', 0],

    // 2024 events (past)
    ['Grand Opening Wildlife Festival 2024', 'The park\'s grand opening weekend celebrated with a spectacular wildlife festival.', 'The park opened its gates for the first time in summer 2024 with a spectacular weekend-long festival. Over 12,000 visitors attended across the two days, enjoying all five habitats for the first time plus live entertainment, keeper talks, and special commemorative activities.', 'wildlife_festival', '2024-07-20', 2024, null, '/images/rainforest-festival.jpg', 0],
    ['Savannah Safari Nights 2024', 'The inaugural night safari event, exploring the Savannah after dark.', 'Our first-ever night safari event in autumn 2024 sold out within 24 hours. Ranger-guided tours after dark gave 200 lucky visitors an unforgettable experience of the Savannah Plains under the stars.', 'safari', '2024-10-11', 2024, 2, '/images/night-safari.jpg', 0],
  ];

  events.forEach(e => insertEvent.run(...e));

  console.log('✅ Database seeded successfully');
} else {
  console.log('ℹ️  Database already contains data — skipping seed');
}

export default db;
