import fs from "node:fs";
import path from "node:path";
import { PrismaClient, SeatDeck, SeatType, StopType, TripSeatStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

function loadEnvIfMissing() {
  if (process.env.DATABASE_URL) return;
  const candidates = [
    path.resolve(process.cwd(), ".env"),
    path.resolve(__dirname, "../.env"),
    path.resolve(__dirname, "../../../.env"),
  ];
  for (const envPath of candidates) {
    if (!fs.existsSync(envPath)) continue;
    const content = fs.readFileSync(envPath, "utf8");
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const eqIdx = line.indexOf("=");
      if (eqIdx === -1) continue;
      const key = line.slice(0, eqIdx).trim();
      let val = line.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
    if (process.env.DATABASE_URL) break;
  }
}

loadEnvIfMissing();

const prisma = new PrismaClient();

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Development seed script must not run in production.");
  }

  console.log("Seeding SHIV SHAKTI TRAVELS development database...");

  // 1. Primary Operator
  const operator = await prisma.operator.upsert({
    where: { slug: "shiv-shakti-travels" },
    update: {},
    create: {
      name: "SHIV SHAKTI TRAVELS",
      slug: "shiv-shakti-travels",
      tagline: "Every Journey Begins With Trust.",
      isPrimary: true,
      isActive: true,
    },
  });

  // 2. Roles & Permissions
  const permissionsList = [
    { code: "dashboard:read", module: "dashboard" },
    { code: "buses:read", module: "buses" },
    { code: "buses:write", module: "buses" },
    { code: "layouts:write", module: "layouts" },
    { code: "routes:write", module: "routes" },
    { code: "schedules:write", module: "schedules" },
    { code: "fares:write", module: "fares" },
    { code: "bookings:read", module: "bookings" },
    { code: "bookings:write", module: "bookings" },
    { code: "refunds:write", module: "refunds" },
    { code: "reports:read", module: "reports" },
    { code: "audit:read", module: "audit" },
    { code: "settings:write", module: "settings" },
  ];

  const permissionMap = new Map<string, string>();
  for (const p of permissionsList) {
    const rec = await prisma.permission.upsert({
      where: { code: p.code },
      update: {},
      create: p,
    });
    permissionMap.set(p.code, rec.id);
  }

  const rolesDef: Array<{ slug: string; name: string; perms: string[] }> = [
    { slug: "CUSTOMER", name: "Customer", perms: [] },
    {
      slug: "SUPER_ADMIN",
      name: "Super Admin",
      perms: permissionsList.map((p) => p.code),
    },
    {
      slug: "OPERATIONS_MANAGER",
      name: "Operations Manager",
      perms: [
        "dashboard:read",
        "buses:read",
        "buses:write",
        "layouts:write",
        "routes:write",
        "schedules:write",
      ],
    },
    {
      slug: "BOOKING_MANAGER",
      name: "Booking Manager",
      perms: ["dashboard:read", "bookings:read", "bookings:write", "buses:read"],
    },
    {
      slug: "FINANCE_MANAGER",
      name: "Finance Manager",
      perms: ["dashboard:read", "bookings:read", "refunds:write", "fares:write", "reports:read"],
    },
    {
      slug: "SUPPORT_EXECUTIVE",
      name: "Support Executive",
      perms: ["dashboard:read", "bookings:read"],
    },
  ];

  const roleMap = new Map<string, string>();
  for (const r of rolesDef) {
    const role = await prisma.role.upsert({
      where: { slug: r.slug },
      update: { name: r.name },
      create: { slug: r.slug, name: r.name },
    });
    roleMap.set(r.slug, role.id);

    for (const pCode of r.perms) {
      const pid = permissionMap.get(pCode);
      if (pid) {
        await prisma.rolePermission.upsert({
          where: { roleId_permissionId: { roleId: role.id, permissionId: pid } },
          update: {},
          create: { roleId: role.id, permissionId: pid },
        });
      }
    }
  }

  // 3. Initial Admin Bootstrap (env-configured, never hardcoded default in prod)
  const adminEmail =
    process.env.INITIAL_ADMIN_EMAIL || "admin@shivshaktitravels.example";
  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD || "ChangeMe@2026!";
  const adminHash = await bcrypt.hash(adminPassword, 12);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      mobile: "9999900001",
      fullName: "Platform Super Admin",
      passwordHash: adminHash,
      isEmailVerified: true,
      isMobileVerified: true,
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: adminUser.id,
        roleId: roleMap.get("SUPER_ADMIN")!,
      },
    },
    update: {},
    create: {
      userId: adminUser.id,
      roleId: roleMap.get("SUPER_ADMIN")!,
    },
  });

  // Sample Dev Customer
  const customerHash = await bcrypt.hash("Customer@123", 10);
  const customerUser = await prisma.user.upsert({
    where: { email: "customer.demo@shivshaktitravels.example" },
    update: {},
    create: {
      email: "customer.demo@shivshaktitravels.example",
      mobile: "9876543210",
      fullName: "Aarav Sharma",
      passwordHash: customerHash,
      isEmailVerified: true,
      isMobileVerified: true,
      customerProfile: {
        create: {
          gender: "MALE",
          city: "Delhi",
        },
      },
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: customerUser.id,
        roleId: roleMap.get("CUSTOMER")!,
      },
    },
    update: {},
    create: {
      userId: customerUser.id,
      roleId: roleMap.get("CUSTOMER")!,
    },
  });

  // 4. Cities & Stops
  const citySeeds = [
    { name: "Delhi", code: "DEL", state: "Delhi NCR", isHub: true },
    { name: "Chandigarh", code: "IXC", state: "Chandigarh", isHub: true },
    { name: "Dharamshala", code: "DHM", state: "Himachal Pradesh", isHub: true },
    { name: "Manali", code: "MNL", state: "Himachal Pradesh", isHub: true },
    { name: "Shimla", code: "SLV", state: "Himachal Pradesh", isHub: true },
    { name: "Amritsar", code: "ATQ", state: "Punjab", isHub: false },
    { name: "McLeod Ganj", code: "MCL", state: "Himachal Pradesh", isHub: false },
    { name: "Dalhousie", code: "DAL", state: "Himachal Pradesh", isHub: false },
  ];

  const cityByCode = new Map<string, string>();
  const stopByCode = new Map<string, string>();

  for (const c of citySeeds) {
    const city = await prisma.city.upsert({
      where: { code: c.code },
      update: { name: c.name, state: c.state, isHub: c.isHub },
      create: c,
    });
    cityByCode.set(c.code, city.id);

    const existingStops = await prisma.stop.findMany({ where: { cityId: city.id } });
    if (existingStops.length === 0) {
      const s1 = await prisma.stop.create({
        data: {
          cityId: city.id,
          name: `${c.name} Central ISBT`,
          landmark: `Main Bus Terminal (${c.code})`,
          address: `Central Highway Stand, ${c.name}`,
          type: StopType.BOTH,
        },
      });
      const s2 = await prisma.stop.create({
        data: {
          cityId: city.id,
          name: `${c.name} Bypass Lounge`,
          landmark: "Highway Express Pickup Point",
          address: `Outer Ring Junction, ${c.name}`,
          type: StopType.BOTH,
        },
      });
      stopByCode.set(`${c.code}-1`, s1.id);
      stopByCode.set(`${c.code}-2`, s2.id);
    } else {
      stopByCode.set(`${c.code}-1`, existingStops[0].id);
      stopByCode.set(`${c.code}-2`, (existingStops[1] ?? existingStops[0]).id);
    }
  }

  // 5. Amenities & Bus Types
  const amenitiesSeed = [
    { code: "ac", name: "Air Conditioning", iconName: "Snowflake" },
    { code: "recliner", name: "Reclining Seats", iconName: "Armchair" },
    { code: "charging", name: "Charging Ports", iconName: "Zap" },
    { code: "wifi", name: "Wi-Fi", iconName: "Wifi" },
    { code: "reading_light", name: "Reading Lights", iconName: "Lightbulb" },
    { code: "legroom", name: "Spacious Legroom", iconName: "Maximize2" },
    { code: "luggage", name: "Luggage Storage", iconName: "Luggage" },
    { code: "gps", name: "GPS Tracking", iconName: "Navigation" },
  ];
  const amenityIds: string[] = [];
  for (const a of amenitiesSeed) {
    const rec = await prisma.amenity.upsert({
      where: { code: a.code },
      update: {},
      create: a,
    });
    amenityIds.push(rec.id);
  }

  const volvoType = await prisma.busType.upsert({
    where: { slug: "volvo-ac-sleeper" },
    update: {},
    create: {
      name: "Volvo Multi-Axle AC Sleeper",
      slug: "volvo-ac-sleeper",
      isAc: true,
      isSleeper: true,
      description: "Flagship multi-axle overnight mountain sleeper coach.",
    },
  });

  const semiSleeperType = await prisma.busType.upsert({
    where: { slug: "luxury-ac-semi-sleeper" },
    update: {},
    create: {
      name: "Luxury AC Semi-Sleeper",
      slug: "luxury-ac-semi-sleeper",
      isAc: true,
      isSleeper: false,
      description: "2+1 executive reclining seats with generous legroom.",
    },
  });

  // 6. Seat Layouts
  let sleeperLayout = await prisma.seatLayout.findFirst({
    where: { layoutType: "sleeper-2x1" },
  });
  if (!sleeperLayout) {
    const sleeperSeats = [];
    for (const deck of [SeatDeck.LOWER, SeatDeck.UPPER]) {
      const prefix = deck === SeatDeck.LOWER ? "L" : "U";
      let n = 1;
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 3; c++) {
          sleeperSeats.push({
            seatNumber: `${prefix}${n++}`,
            deck,
            rowIndex: r,
            colIndex: c,
            seatType: SeatType.SLEEPER,
            isWindow: c === 0 || c === 2,
            priceMultiplierBps: deck === SeatDeck.LOWER ? 11000 : 10000,
          });
        }
      }
    }
    sleeperLayout = await prisma.seatLayout.create({
      data: {
        name: "2+1 Sleeper (36 Berths)",
        layoutType: "sleeper-2x1",
        totalSeats: 36,
        rowsLower: 6,
        colsLower: 3,
        rowsUpper: 6,
        colsUpper: 3,
        aisleAfterCol: 0,
        seats: { create: sleeperSeats },
      },
    });
  }

  let seaterLayout = await prisma.seatLayout.findFirst({
    where: { layoutType: "2x1-seater" },
  });
  if (!seaterLayout) {
    const seats2x1 = [];
    let n = 1;
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 3; c++) {
        seats2x1.push({
          seatNumber: `S${n++}`,
          deck: SeatDeck.LOWER,
          rowIndex: r,
          colIndex: c,
          seatType: SeatType.SEMI_SLEEPER,
          isWindow: c === 0 || c === 2,
          priceMultiplierBps: c === 0 || c === 2 ? 10400 : 10000,
        });
      }
    }
    seaterLayout = await prisma.seatLayout.create({
      data: {
        name: "2+1 Executive Semi-Sleeper (30 Seats)",
        layoutType: "2x1-seater",
        totalSeats: 30,
        rowsLower: 10,
        colsLower: 3,
        rowsUpper: 0,
        colsUpper: 0,
        aisleAfterCol: 0,
        seats: { create: seats2x1 },
      },
    });
  }

  // 7. Buses
  const bus1 = await prisma.bus.upsert({
    where: { registrationNumber: "HP-01-SS-9601" },
    update: {},
    create: {
      operatorId: operator.id,
      busTypeId: volvoType.id,
      seatLayoutId: sleeperLayout.id,
      name: "Volvo 9600 Multi-Axle AC Sleeper",
      registrationNumber: "HP-01-SS-9601",
      capacity: 36,
      imageUrl: "/images/fleet-volvo-sleeper.jpg",
      interiorImageUrl: "/images/fleet-interior.jpg",
      amenities: {
        create: amenityIds.map((amenityId) => ({ amenityId })),
      },
    },
  });

  const bus2 = await prisma.bus.upsert({
    where: { registrationNumber: "HP-01-SS-7204" },
    update: {},
    create: {
      operatorId: operator.id,
      busTypeId: semiSleeperType.id,
      seatLayoutId: seaterLayout.id,
      name: "Himalayan Glider Luxury AC Semi-Sleeper",
      registrationNumber: "HP-01-SS-7204",
      capacity: 30,
      imageUrl: "/images/fleet-semi-sleeper.jpg",
      interiorImageUrl: "/images/fleet-interior.jpg",
      amenities: {
        create: amenityIds.slice(0, 6).map((amenityId) => ({ amenityId })),
      },
    },
  });

  // 8. Sample Routes, Schedules & Materialized Trips (Next 3 days)
  const routeDefs = [
    {
      name: "Delhi → Dharamshala (Demo)",
      origin: "DEL",
      dest: "DHM",
      distanceKm: 475,
      minutes: 615,
      bus: bus1,
      depTime: "20:30",
      farePaise: 149900,
    },
    {
      name: "Chandigarh → Manali (Demo)",
      origin: "IXC",
      dest: "MNL",
      distanceKm: 295,
      minutes: 450,
      bus: bus1,
      depTime: "22:00",
      farePaise: 129900,
    },
    {
      name: "Delhi → Shimla (Demo)",
      origin: "DEL",
      dest: "SLV",
      distanceKm: 342,
      minutes: 525,
      bus: bus2,
      depTime: "21:15",
      farePaise: 119900,
    },
    {
      name: "Chandigarh → Dharamshala (Demo)",
      origin: "IXC",
      dest: "DHM",
      distanceKm: 245,
      minutes: 375,
      bus: bus2,
      depTime: "08:00",
      farePaise: 84900,
    },
  ];

  const layoutSeatsCache = new Map<string, Awaited<ReturnType<typeof prisma.seat.findMany>>>();
  layoutSeatsCache.set(
    sleeperLayout.id,
    await prisma.seat.findMany({ where: { seatLayoutId: sleeperLayout.id } })
  );
  layoutSeatsCache.set(
    seaterLayout.id,
    await prisma.seat.findMany({ where: { seatLayoutId: seaterLayout.id } })
  );

  for (const rDef of routeDefs) {
    let route = await prisma.route.findFirst({ where: { name: rDef.name } });
    if (!route) {
      route = await prisma.route.create({
        data: {
          operatorId: operator.id,
          originCityId: cityByCode.get(rDef.origin)!,
          destinationCityId: cityByCode.get(rDef.dest)!,
          name: rDef.name,
          distanceKm: rDef.distanceKm,
          estimatedMinutes: rDef.minutes,
          routeStops: {
            create: [
              {
                stopId: stopByCode.get(`${rDef.origin}-1`)!,
                sequenceOrder: 1,
                offsetMinutes: 0,
                isBoarding: true,
                isDropping: false,
              },
              {
                stopId: stopByCode.get(`${rDef.origin}-2`)!,
                sequenceOrder: 2,
                offsetMinutes: 20,
                isBoarding: true,
                isDropping: false,
              },
              {
                stopId: stopByCode.get(`${rDef.dest}-1`)!,
                sequenceOrder: 3,
                offsetMinutes: rDef.minutes - 15,
                isBoarding: false,
                isDropping: true,
              },
              {
                stopId: stopByCode.get(`${rDef.dest}-2`)!,
                sequenceOrder: 4,
                offsetMinutes: rDef.minutes,
                isBoarding: false,
                isDropping: true,
              },
            ],
          },
        },
      });
    }

    let schedule = await prisma.schedule.findFirst({
      where: { routeId: route.id, busId: rDef.bus.id },
    });
    if (!schedule) {
      schedule = await prisma.schedule.create({
        data: {
          operatorId: operator.id,
          routeId: route.id,
          busId: rDef.bus.id,
          departureTimeIst: rDef.depTime,
          durationMinutes: rDef.minutes,
          baseFarePaise: rDef.farePaise,
          daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
          isOvernight: Number(rDef.depTime.split(":")[0]) >= 18,
        },
      });
    }

    const templateSeats = layoutSeatsCache.get(rDef.bus.seatLayoutId) ?? [];

    for (let dayOffset = 0; dayOffset < 3; dayOffset++) {
      const dt = new Date();
      dt.setDate(dt.getDate() + dayOffset);
      const y = dt.getFullYear();
      const m = String(dt.getMonth() + 1).padStart(2, "0");
      const d = String(dt.getDate()).padStart(2, "0");
      const dateIst = `${y}-${m}-${d}`;
      const tripCode = `SST-${rDef.origin}-${rDef.dest}-${dateIst}-${rDef.depTime.replace(":", "")}`;

      const existingTrip = await prisma.trip.findUnique({ where: { tripCode } });
      if (!existingTrip) {
        const depAt = new Date(`${dateIst}T${rDef.depTime}:00+05:30`);
        const arrAt = new Date(depAt.getTime() + rDef.minutes * 60000);

        await prisma.trip.create({
          data: {
            operatorId: operator.id,
            scheduleId: schedule.id,
            routeId: route.id,
            busId: rDef.bus.id,
            tripCode,
            journeyDateIst: dateIst,
            departureAt: depAt,
            arrivalAt: arrAt,
            durationMinutes: rDef.minutes,
            baseFarePaise: rDef.farePaise,
            taxPercentBps: 500,
            tripSeats: {
              create: templateSeats.map((s) => ({
                seatNumber: s.seatNumber,
                deck: s.deck,
                rowIndex: s.rowIndex,
                colIndex: s.colIndex,
                seatType: s.seatType,
                isWindow: s.isWindow,
                isLadiesOnly: s.isLadiesOnly,
                farePaise: Math.round((rDef.farePaise * s.priceMultiplierBps) / 10000),
                status: TripSeatStatus.AVAILABLE,
              })),
            },
          },
        });
      }
    }
  }

  // 9. System Settings (Configurable hold & draft cancellation policy)
  await prisma.systemSetting.upsert({
    where: { key: "booking_rules" },
    update: {},
    create: {
      key: "booking_rules",
      description: "Server-authoritative seat hold and booking configuration",
      value: {
        seatHoldTtlSeconds: 600,
        maxSeatsPerBooking: 6,
        taxPercentBps: 500,
        convenienceFeePaise: 0,
      },
    },
  });

  await prisma.systemSetting.upsert({
    where: { key: "cancellation_policy" },
    update: {},
    create: {
      key: "cancellation_policy",
      description: "Configurable refund policy slabs (awaiting final client sign-off)",
      value: {
        isDraft: true,
        slabs: [
          { minHoursBeforeDeparture: 24, refundPercent: 90 },
          { minHoursBeforeDeparture: 12, refundPercent: 65 },
          { minHoursBeforeDeparture: 0, refundPercent: 0 },
        ],
      },
    },
  });

  console.log("Development seed completed.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
