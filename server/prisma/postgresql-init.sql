-- =====================================================================
-- GoExplore — PostgreSQL Schema + Seed SQL for Prisma Studio
-- Paste and run in Prisma Studio -> SQL tab (Schema: public)
-- Matches server/prisma/schema.prisma exactly.
-- =====================================================================

-- 1. Enums
DO $$ BEGIN
  CREATE TYPE "Role" AS ENUM ('ADMIN', 'CLIENT');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "BookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "InquiryStatus" AS ENUM ('OPEN', 'RESOLVED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2. Tables
CREATE TABLE IF NOT EXISTS "User" (
  "id"           TEXT PRIMARY KEY,
  "name"         TEXT NOT NULL,
  "email"        TEXT NOT NULL UNIQUE,
  "passwordHash" TEXT NOT NULL,
  "role"         "Role" NOT NULL DEFAULT 'CLIENT',
  "avatarUrl"    TEXT,
  "bio"          TEXT,
  "createdAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "Package" (
  "id"          SERIAL PRIMARY KEY,
  "name"        TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "price"       INTEGER NOT NULL,
  "duration"    TEXT NOT NULL,
  "category"    TEXT NOT NULL,
  "featured"    BOOLEAN NOT NULL DEFAULT false,
  "image"       TEXT NOT NULL,
  "rating"      INTEGER NOT NULL DEFAULT 5,
  "location"    TEXT NOT NULL,
  "isActive"    BOOLEAN NOT NULL DEFAULT true,
  "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdById" TEXT REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "Destination" (
  "id"        SERIAL PRIMARY KEY,
  "name"      TEXT NOT NULL UNIQUE,
  "flag"      TEXT NOT NULL,
  "popular"   BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "Booking" (
  "id"         TEXT PRIMARY KEY,
  "travelers"  INTEGER NOT NULL,
  "unitPrice"  INTEGER NOT NULL,
  "totalPrice" INTEGER NOT NULL,
  "status"     "BookingStatus" NOT NULL DEFAULT 'CONFIRMED',
  "cardLast4"  TEXT,
  "createdAt"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "userId"     TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "packageId"  INTEGER NOT NULL REFERENCES "Package"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "ContactMessage" (
  "id"        TEXT PRIMARY KEY,
  "name"      TEXT NOT NULL,
  "email"     TEXT NOT NULL,
  "subject"   TEXT NOT NULL,
  "message"   TEXT NOT NULL,
  "status"    "InquiryStatus" NOT NULL DEFAULT 'OPEN',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "userId"    TEXT REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "ChatMessage" (
  "id"        TEXT PRIMARY KEY,
  "sessionId" TEXT NOT NULL,
  "sender"    TEXT NOT NULL,
  "content"   TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "userId"    TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- 3. Indexes
CREATE INDEX IF NOT EXISTS "Package_category_idx" ON "Package"("category");
CREATE INDEX IF NOT EXISTS "Package_featured_idx" ON "Package"("featured");
CREATE INDEX IF NOT EXISTS "Package_isActive_idx" ON "Package"("isActive");
CREATE INDEX IF NOT EXISTS "Booking_userId_idx" ON "Booking"("userId");
CREATE INDEX IF NOT EXISTS "Booking_packageId_idx" ON "Booking"("packageId");
CREATE INDEX IF NOT EXISTS "ContactMessage_status_idx" ON "ContactMessage"("status");
CREATE INDEX IF NOT EXISTS "ChatMessage_sessionId_createdAt_idx" ON "ChatMessage"("sessionId", "createdAt");
CREATE INDEX IF NOT EXISTS "ChatMessage_userId_idx" ON "ChatMessage"("userId");

-- 4. Seed Demo Users (Admin: Admin@123 | Client: Client@123)
INSERT INTO "User" ("id", "name", "email", "passwordHash", "role", "avatarUrl", "bio")
VALUES
  (
    'seed-admin-001',
    'GoExplore Admin',
    'admin@goexplore.example',
    '$2b$12$Z1MJjipIX99y3a3JHivNFOsR5qal0xK5J.8xDBM5YYto4h3DsAnIW',
    'ADMIN',
    NULL,
    'Administrator managing GoExplore trips, destinations, bookings, and user access.'
  ),
  (
    'seed-client-001',
    'Monkey Magic',
    'client@goexplore.example',
    '$2b$12$JuJrEZdqckrUm5GorY1OFe5/QE4iPHKXRj6QYN.zP6niBL1zIUkIO',
    'CLIENT',
    'https://imgs.search.brave.com/zbleVWffyy4PQ4KGG73ZGjuphdmY3BapVAC2r-i3ip8/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9saWZl/b2Z5b3V0dWJlci5j/b20vd3AtY29udGVu/dC91cGxvYWRzLzIw/MjMvMDMvTW9ua2V5/LU1hZ2ljLVlvdVR1/YmUtMTAyNHg1NzYu/anBn',
    'I explore the world on a budget, uncover hidden gems, and travel smart.'
  )
ON CONFLICT ("email") DO NOTHING;

-- 5. Seed Destinations (8)
INSERT INTO "Destination" ("name", "flag", "popular")
VALUES
  ('Bali, Indonesia',   '🇮🇩', true),
  ('Tokyo, Japan',      '🇯🇵', true),
  ('Santorini, Greece', '🇬🇷', true),
  ('Switzerland',       '🇨🇭', false),
  ('Peru',              '🇵🇪', false),
  ('Kenya',             '🇰🇪', false),
  ('Thailand',          '🇹🇭', false),
  ('Italy',             '🇮🇹', false)
ON CONFLICT ("name") DO NOTHING;

-- 6. Seed Travel Packages (12)
INSERT INTO "Package" ("name", "description", "price", "duration", "category", "featured", "image", "rating", "location", "createdById")
SELECT v.name, v.description, v.price, v.duration, v.category, v.featured, v.image, v.rating, v.location, 'seed-admin-001'
FROM (VALUES
  ('Bali Paradise Getaway',      'Experience the perfect blend of culture, beaches, and adventure in beautiful Bali. Includes temple visits, beach activities, and traditional cuisine.', 114560, '6 Days / 5 Nights', 'Beach',     true,  'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 5, 'Bali, Indonesia'),
  ('Swiss Alps Adventure',       'Discover the majestic Swiss Alps with guided hiking tours, cable car experiences, and cozy mountain chalet accommodations.',                                 167475, '7 Days / 6 Nights', 'Adventure', true,  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 4, 'Interlaken, Switzerland'),
  ('Tokyo Urban Explorer',       'Immerse yourself in the vibrant culture of Tokyo with guided tours of historic temples, modern districts, and authentic sushi experiences.',                 141018, '5 Days / 4 Nights', 'City',      true,  'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?q=80&w=2071&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 5, 'Tokyo, Japan'),
  ('Santorini Sunset Cruise',    'Sail around the stunning Greek islands with luxury yacht accommodations, private beach access, and breathtaking sunset views.',                              220390, '5 Days / 4 Nights', 'Luxury',    true,  'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 5, 'Santorini, Greece'),
  ('Machu Picchu Trek',          'Embark on an unforgettable journey to the ancient Incan citadel with expert guides, comfortable camping, and stunning mountain vistas.',                     149837, '6 Days / 5 Nights', 'Adventure', true,  'https://images.unsplash.com/photo-1587595431973-160d0d94add1?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 4, 'Cusco, Peru'),
  ('Safari Adventure Kenya',     'Experience the wild beauty of Africa with guided safari tours, luxury tent accommodations, and close encounters with wildlife.',                             255667, '7 Days / 6 Nights', 'Wildlife',  true,  'https://images.unsplash.com/photo-1549366021-9f761d450615?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', 5, 'Masai Mara, Kenya'),
  ('Maldives Overwater Retreat', 'Unwind in a private overwater villa surrounded by crystal-clear turquoise lagoons, coral reefs, and serene ocean sunsets.',                                  289000, '5 Days / 4 Nights', 'Luxury',    false, 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?q=80&w=1965&auto=format&fit=crop', 5, 'Malé, Maldives'),
  ('Paris Art & Lights Tour',    'Explore world-famous museums, romantic riverside cafés, and iconic landmarks including the Eiffel Tower and Montmartre.',                                    158500, '5 Days / 4 Nights', 'Culture',   false, 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=2073&auto=format&fit=crop', 5, 'Paris, France'),
  ('Dubai Desert & Skyline',     'Combine golden desert dune safaris with futuristic architecture, waterfront dining, and luxury shopping across Dubai.',                                      129900, '4 Days / 3 Nights', 'City',      false, 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=2070&auto=format&fit=crop', 4, 'Dubai, UAE'),
  ('Kyoto Heritage Escape',      'Walk through serene bamboo groves, historic wooden geisha districts, and centuries-old shrines with a local cultural guide.',                                136200, '5 Days / 4 Nights', 'Culture',   false, 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=2070&auto=format&fit=crop', 5, 'Kyoto, Japan'),
  ('Phuket Island Hopping',      'Cruise past limestone cliffs, snorkel in emerald bays, and enjoy vibrant night markets on Thailand''s tropical southern coast.',                             78400,  '5 Days / 4 Nights', 'Beach',     false, 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?q=80&w=2039&auto=format&fit=crop', 4, 'Phuket, Thailand'),
  ('Amalfi Coast Roadtrip',      'Drive along cliffside Mediterranean villages, savor fresh coastal cuisine, and relax by sunlit pebble coves in southern Italy.',                             194500, '6 Days / 5 Nights', 'Culture',   false, 'https://images.unsplash.com/photo-1533587851505-d119e13fa0d7?q=80&w=2070&auto=format&fit=crop', 5, 'Amalfi, Italy')
) AS v(name, description, price, duration, category, featured, image, rating, location)
WHERE NOT EXISTS (SELECT 1 FROM "Package" WHERE "name" = v.name);
