import type { BoardingDroppingPoint, BusSchedule } from "@/types";
import { FLEET_MODELS } from "./buses";
import { buildSeatMap } from "./seatLayouts";

const CITY_POINTS: Record<
  string,
  { boarding: Omit<BoardingDroppingPoint, "type" | "time">[]; dropping: Omit<BoardingDroppingPoint, "type" | "time">[] }
> = {
  delhi: {
    boarding: [
      {
        id: "del-b1",
        name: "Kashmiri Gate ISBT (Gate 3)",
        landmark: "Near Metro Exit Gate 4",
        address: "Ring Road, Kashmiri Gate, New Delhi",
      },
      {
        id: "del-b2",
        name: "Majnu Ka Tilla Boarding Lounge",
        landmark: "Opposite Tibetan Colony Footbridge",
        address: "Outer Ring Road, Majnu Ka Tilla, New Delhi",
      },
      {
        id: "del-b3",
        name: "Karnal Bypass Pickup Point",
        landmark: "Near Mukarba Chowk Flyover",
        address: "GT Karnal Road, North Delhi",
      },
    ],
    dropping: [
      {
        id: "del-d1",
        name: "Majnu Ka Tilla Drop Bay",
        landmark: "Outer Ring Road Layby",
        address: "Majnu Ka Tilla, New Delhi",
      },
      {
        id: "del-d2",
        name: "Kashmiri Gate ISBT Arrival",
        landmark: "ISBT Terminal Bay",
        address: "Kashmiri Gate, New Delhi",
      },
    ],
  },
  chandigarh: {
    boarding: [
      {
        id: "ixc-b1",
        name: "Sector 43 ISBT",
        landmark: "Himachal Express Counter Bay",
        address: "Sector 43, Chandigarh",
      },
      {
        id: "ixc-b2",
        name: "Tribune Chowk",
        landmark: "Near Verka Milk Booth",
        address: "Dakshin Marg, Chandigarh",
      },
      {
        id: "ixc-b3",
        name: "Zirakpur Flyover Point",
        landmark: "Ambala-Chandigarh Highway",
        address: "Zirakpur Junction, Mohali",
      },
    ],
    dropping: [
      {
        id: "ixc-d1",
        name: "Tribune Chowk Drop",
        landmark: "Dakshin Marg Junction",
        address: "Sector 29/31, Chandigarh",
      },
      {
        id: "ixc-d2",
        name: "Sector 43 ISBT",
        landmark: "Main Arrival Platform",
        address: "Sector 43, Chandigarh",
      },
    ],
  },
  dharamshala: {
    boarding: [
      {
        id: "dhm-b1",
        name: "Dharamshala ISBT",
        landmark: "Main Bus Stand Upper Bay",
        address: "Kotwali Bazaar Road, Dharamshala",
      },
      {
        id: "dhm-b2",
        name: "Bypass Kangra Crossing",
        landmark: "Near Sheela Chowk",
        address: "Dharamshala-Kangra Highway",
      },
    ],
    dropping: [
      {
        id: "dhm-d1",
        name: "Sheela Chowk",
        landmark: "Near HPCA Stadium Approach",
        address: "Dharamshala, Himachal Pradesh",
      },
      {
        id: "dhm-d2",
        name: "Dharamshala Main Bus Stand",
        landmark: "Kotwali Bazaar Terminal",
        address: "Dharamshala, Himachal Pradesh",
      },
    ],
  },
  manali: {
    boarding: [
      {
        id: "mnl-b1",
        name: "Manali Private Volvo Stand",
        landmark: "Near Patlikuhal Bridge",
        address: "Mall Road Approach, Manali",
      },
      {
        id: "mnl-b2",
        name: "Rangri Pickup Bay",
        landmark: "NH-3 Kullu Highway",
        address: "Rangri, Manali",
      },
    ],
    dropping: [
      {
        id: "mnl-d1",
        name: "Rangri Volvo Drop",
        landmark: "NH-3 Highway Junction",
        address: "Rangri, Manali",
      },
      {
        id: "mnl-d2",
        name: "Manali Private Volvo Stand",
        landmark: "Central Stand near Beas Bridge",
        address: "Manali, Himachal Pradesh",
      },
    ],
  },
  shimla: {
    boarding: [
      {
        id: "slv-b1",
        name: "ISBT Tutikandi",
        landmark: "Main Departure Bay",
        address: "Tutikandi, Shimla",
      },
      {
        id: "slv-b2",
        name: "Victory Tunnel",
        landmark: "Near Circular Road Junction",
        address: "Circular Road, Shimla",
      },
    ],
    dropping: [
      {
        id: "slv-d1",
        name: "ISBT Tutikandi",
        landmark: "Shimla Arrival Terminal",
        address: "Tutikandi, Shimla",
      },
      {
        id: "slv-d2",
        name: "Victory Tunnel Drop",
        landmark: "Old Bus Stand Approach",
        address: "Circular Road, Shimla",
      },
    ],
  },
  amritsar: {
    boarding: [
      {
        id: "atq-b1",
        name: "Amritsar ISBT",
        landmark: "GT Road Express Platform",
        address: "Mahan Singh Gate Road, Amritsar",
      },
      {
        id: "atq-b2",
        name: "Golden Gate Bypass",
        landmark: "NH-3 Entrance Arch",
        address: "GT Road, Amritsar",
      },
    ],
    dropping: [
      {
        id: "atq-d1",
        name: "Golden Gate Bypass",
        landmark: "Amritsar Welcome Arch",
        address: "GT Road, Amritsar",
      },
      {
        id: "atq-d2",
        name: "Amritsar ISBT",
        landmark: "Hall Gate Terminal",
        address: "Amritsar, Punjab",
      },
    ],
  },
  "mcleod-ganj": {
    boarding: [
      {
        id: "mcl-b1",
        name: "McLeod Ganj Bus Stand",
        landmark: "Near Main Square Taxi Stand",
        address: "Temple Road, McLeod Ganj",
      },
      {
        id: "mcl-b2",
        name: "Khara Danda Road Junction",
        landmark: "Below Forsyth Ganj",
        address: "McLeod Ganj Approach",
      },
    ],
    dropping: [
      {
        id: "mcl-d1",
        name: "Forsyth Ganj Point",
        landmark: "Upper Cantonment Crossing",
        address: "McLeod Ganj Road",
      },
      {
        id: "mcl-d2",
        name: "McLeod Ganj Main Stand",
        landmark: "Temple Road Square",
        address: "McLeod Ganj, Dharamshala",
      },
    ],
  },
  dalhousie: {
    boarding: [
      {
        id: "dal-b1",
        name: "Dalhousie Bus Stand",
        landmark: "Near Subhash Chowk",
        address: "Banikhet-Dalhousie Road",
      },
      {
        id: "dal-b2",
        name: "Banikhet Crossing",
        landmark: "NH-154A Junction",
        address: "Banikhet, Chamba",
      },
    ],
    dropping: [
      {
        id: "dal-d1",
        name: "Banikhet Drop Bay",
        landmark: "Chamba Valley Approach",
        address: "Banikhet, Himachal Pradesh",
      },
      {
        id: "dal-d2",
        name: "Dalhousie Gandhi Chowk Stand",
        landmark: "Subhash-Gandhi Chowk Road",
        address: "Dalhousie, Himachal Pradesh",
      },
    ],
  },
};

function addMinutesToTime(hhmm: string, offsetMinutes: number): string {
  const [h, m] = hhmm.split(":").map(Number);
  const total = ((h * 60 + m + offsetMinutes) % 1440 + 1440) % 1440;
  const nh = Math.floor(total / 60);
  const nm = total % 60;
  return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}`;
}

interface RawScheduleSeed {
  id: string;
  modelIdx: 0 | 1 | 2 | 3;
  routeId: string;
  originId: string;
  destinationId: string;
  originName: string;
  destinationName: string;
  departureTime: string;
  durationMinutes: number;
  baseFare: number;
  seed: number;
}

function formatDuration(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

const RAW_SCHEDULES: RawScheduleSeed[] = [
  // Delhi -> Dharamshala (4 varied options)
  { id: "sst-del-dhm-01", modelIdx: 0, routeId: "route-del-dhm", originId: "delhi", destinationId: "dharamshala", originName: "Delhi", destinationName: "Dharamshala", departureTime: "20:30", durationMinutes: 615, baseFare: 1499, seed: 11 },
  { id: "sst-del-dhm-02", modelIdx: 1, routeId: "route-del-dhm", originId: "delhi", destinationId: "dharamshala", originName: "Delhi", destinationName: "Dharamshala", departureTime: "21:15", durationMinutes: 630, baseFare: 1299, seed: 22 },
  { id: "sst-del-dhm-03", modelIdx: 2, routeId: "route-del-dhm", originId: "delhi", destinationId: "dharamshala", originName: "Delhi", destinationName: "Dharamshala", departureTime: "07:00", durationMinutes: 645, baseFare: 1149, seed: 33 },
  { id: "sst-del-dhm-04", modelIdx: 3, routeId: "route-del-dhm", originId: "delhi", destinationId: "dharamshala", originName: "Delhi", destinationName: "Dharamshala", departureTime: "18:45", durationMinutes: 675, baseFare: 899, seed: 44 },

  // Delhi -> Manali (4 varied options)
  { id: "sst-del-mnl-01", modelIdx: 0, routeId: "route-del-mnl", originId: "delhi", destinationId: "manali", originName: "Delhi", destinationName: "Manali", departureTime: "19:30", durationMinutes: 690, baseFare: 1649, seed: 55 },
  { id: "sst-del-mnl-02", modelIdx: 1, routeId: "route-del-mnl", originId: "delhi", destinationId: "manali", originName: "Delhi", destinationName: "Manali", departureTime: "21:00", durationMinutes: 705, baseFare: 1399, seed: 66 },
  { id: "sst-del-mnl-03", modelIdx: 2, routeId: "route-del-mnl", originId: "delhi", destinationId: "manali", originName: "Delhi", destinationName: "Manali", departureTime: "17:45", durationMinutes: 720, baseFare: 1249, seed: 77 },
  { id: "sst-del-mnl-04", modelIdx: 0, routeId: "route-del-mnl", originId: "delhi", destinationId: "manali", originName: "Delhi", destinationName: "Manali", departureTime: "22:15", durationMinutes: 680, baseFare: 1749, seed: 88 },

  // Chandigarh -> Shimla (3 options)
  { id: "sst-ixc-slv-01", modelIdx: 2, routeId: "route-ixc-slv", originId: "chandigarh", destinationId: "shimla", originName: "Chandigarh", destinationName: "Shimla", departureTime: "07:30", durationMinutes: 240, baseFare: 549, seed: 91 },
  { id: "sst-ixc-slv-02", modelIdx: 1, routeId: "route-ixc-slv", originId: "chandigarh", destinationId: "shimla", originName: "Chandigarh", destinationName: "Shimla", departureTime: "11:15", durationMinutes: 230, baseFare: 699, seed: 92 },
  { id: "sst-ixc-slv-03", modelIdx: 3, routeId: "route-ixc-slv", originId: "chandigarh", destinationId: "shimla", originName: "Chandigarh", destinationName: "Shimla", departureTime: "15:30", durationMinutes: 255, baseFare: 429, seed: 93 },

  // Chandigarh -> Dharamshala (3 options)
  { id: "sst-ixc-dhm-01", modelIdx: 1, routeId: "route-ixc-dhm", originId: "chandigarh", destinationId: "dharamshala", originName: "Chandigarh", destinationName: "Dharamshala", departureTime: "08:00", durationMinutes: 375, baseFare: 849, seed: 101 },
  { id: "sst-ixc-dhm-02", modelIdx: 0, routeId: "route-ixc-dhm", originId: "chandigarh", destinationId: "dharamshala", originName: "Chandigarh", destinationName: "Dharamshala", departureTime: "23:15", durationMinutes: 360, baseFare: 1099, seed: 102 },
  { id: "sst-ixc-dhm-03", modelIdx: 3, routeId: "route-ixc-dhm", originId: "chandigarh", destinationId: "dharamshala", originName: "Chandigarh", destinationName: "Dharamshala", departureTime: "13:30", durationMinutes: 390, baseFare: 649, seed: 103 },

  // Dharamshala -> Delhi (3 options)
  { id: "sst-dhm-del-01", modelIdx: 0, routeId: "route-dhm-del", originId: "dharamshala", destinationId: "delhi", originName: "Dharamshala", destinationName: "Delhi", departureTime: "19:45", durationMinutes: 600, baseFare: 1449, seed: 111 },
  { id: "sst-dhm-del-02", modelIdx: 1, routeId: "route-dhm-del", originId: "dharamshala", destinationId: "delhi", originName: "Dharamshala", destinationName: "Delhi", departureTime: "20:45", durationMinutes: 615, baseFare: 1199, seed: 112 },
  { id: "sst-dhm-del-03", modelIdx: 2, routeId: "route-dhm-del", originId: "dharamshala", destinationId: "delhi", originName: "Dharamshala", destinationName: "Delhi", departureTime: "08:30", durationMinutes: 630, baseFare: 1049, seed: 113 },

  // Manali -> Chandigarh (3 options)
  { id: "sst-mnl-ixc-01", modelIdx: 1, routeId: "route-mnl-ixc", originId: "manali", destinationId: "chandigarh", originName: "Manali", destinationName: "Chandigarh", departureTime: "09:00", durationMinutes: 450, baseFare: 999, seed: 121 },
  { id: "sst-mnl-ixc-02", modelIdx: 0, routeId: "route-mnl-ixc", originId: "manali", destinationId: "chandigarh", originName: "Manali", destinationName: "Chandigarh", departureTime: "20:30", durationMinutes: 435, baseFare: 1299, seed: 122 },
  { id: "sst-mnl-ixc-03", modelIdx: 2, routeId: "route-mnl-ixc", originId: "manali", destinationId: "chandigarh", originName: "Manali", destinationName: "Chandigarh", departureTime: "14:00", durationMinutes: 465, baseFare: 849, seed: 123 },

  // Delhi -> Shimla
  { id: "sst-del-slv-01", modelIdx: 0, routeId: "route-del-slv", originId: "delhi", destinationId: "shimla", originName: "Delhi", destinationName: "Shimla", departureTime: "21:45", durationMinutes: 525, baseFare: 1299, seed: 131 },
  { id: "sst-del-slv-02", modelIdx: 1, routeId: "route-del-slv", originId: "delhi", destinationId: "shimla", originName: "Delhi", destinationName: "Shimla", departureTime: "06:45", durationMinutes: 540, baseFare: 1099, seed: 132 },

  // Delhi -> Amritsar
  { id: "sst-del-atq-01", modelIdx: 2, routeId: "route-del-atq", originId: "delhi", destinationId: "amritsar", originName: "Delhi", destinationName: "Amritsar", departureTime: "06:30", durationMinutes: 450, baseFare: 949, seed: 141 },
  { id: "sst-del-atq-02", modelIdx: 0, routeId: "route-del-atq", originId: "delhi", destinationId: "amritsar", originName: "Delhi", destinationName: "Amritsar", departureTime: "22:00", durationMinutes: 435, baseFare: 1249, seed: 142 },

  // Delhi -> McLeod Ganj
  { id: "sst-del-mcl-01", modelIdx: 0, routeId: "route-del-mcl", originId: "delhi", destinationId: "mcleod-ganj", originName: "Delhi", destinationName: "McLeod Ganj", departureTime: "20:00", durationMinutes: 660, baseFare: 1549, seed: 151 },
  { id: "sst-del-mcl-02", modelIdx: 1, routeId: "route-del-mcl", originId: "delhi", destinationId: "mcleod-ganj", originName: "Delhi", destinationName: "McLeod Ganj", departureTime: "21:30", durationMinutes: 675, baseFare: 1349, seed: 152 },

  // Delhi -> Dalhousie
  { id: "sst-del-dal-01", modelIdx: 0, routeId: "route-del-dal", originId: "delhi", destinationId: "dalhousie", originName: "Delhi", destinationName: "Dalhousie", departureTime: "19:15", durationMinutes: 675, baseFare: 1599, seed: 161 },
  { id: "sst-del-dal-02", modelIdx: 1, routeId: "route-del-dal", originId: "delhi", destinationId: "dalhousie", originName: "Delhi", destinationName: "Dalhousie", departureTime: "20:45", durationMinutes: 690, baseFare: 1399, seed: 162 },

  // Delhi -> Chandigarh
  { id: "sst-del-ixc-01", modelIdx: 2, routeId: "route-del-ixc", originId: "delhi", destinationId: "chandigarh", originName: "Delhi", destinationName: "Chandigarh", departureTime: "07:15", durationMinutes: 285, baseFare: 699, seed: 171 },
  { id: "sst-del-ixc-02", modelIdx: 1, routeId: "route-del-ixc", originId: "delhi", destinationId: "chandigarh", originName: "Delhi", destinationName: "Chandigarh", departureTime: "16:30", durationMinutes: 275, baseFare: 849, seed: 172 },
  { id: "sst-del-ixc-03", modelIdx: 3, routeId: "route-del-ixc", originId: "delhi", destinationId: "chandigarh", originName: "Delhi", destinationName: "Chandigarh", departureTime: "12:00", durationMinutes: 300, baseFare: 549, seed: 173 },

  // Amritsar -> Dharamshala
  { id: "sst-atq-dhm-01", modelIdx: 3, routeId: "route-atq-dhm", originId: "amritsar", destinationId: "dharamshala", originName: "Amritsar", destinationName: "Dharamshala", departureTime: "08:15", durationMinutes: 315, baseFare: 699, seed: 181 },
  { id: "sst-atq-dhm-02", modelIdx: 2, routeId: "route-atq-dhm", originId: "amritsar", destinationId: "dharamshala", originName: "Amritsar", destinationName: "Dharamshala", departureTime: "14:45", durationMinutes: 300, baseFare: 849, seed: 182 },

  // Reverse key corridors so swapping works seamlessly!
  { id: "sst-mnl-del-01", modelIdx: 0, routeId: "route-mnl-del", originId: "manali", destinationId: "delhi", originName: "Manali", destinationName: "Delhi", departureTime: "18:30", durationMinutes: 690, baseFare: 1649, seed: 191 },
  { id: "sst-mnl-del-02", modelIdx: 1, routeId: "route-mnl-del", originId: "manali", destinationId: "delhi", originName: "Manali", destinationName: "Delhi", departureTime: "20:00", durationMinutes: 705, baseFare: 1399, seed: 192 },
  { id: "sst-slv-ixc-01", modelIdx: 2, routeId: "route-slv-ixc", originId: "shimla", destinationId: "chandigarh", originName: "Shimla", destinationName: "Chandigarh", departureTime: "09:30", durationMinutes: 240, baseFare: 549, seed: 201 },
  { id: "sst-slv-del-01", modelIdx: 1, routeId: "route-slv-del", originId: "shimla", destinationId: "delhi", originName: "Shimla", destinationName: "Delhi", departureTime: "21:00", durationMinutes: 525, baseFare: 1199, seed: 211 },
  { id: "sst-ixc-del-01", modelIdx: 2, routeId: "route-ixc-del", originId: "chandigarh", destinationId: "delhi", originName: "Chandigarh", destinationName: "Delhi", departureTime: "08:00", durationMinutes: 285, baseFare: 699, seed: 221 },
  { id: "sst-ixc-mnl-01", modelIdx: 0, routeId: "route-ixc-mnl", originId: "chandigarh", destinationId: "manali", originName: "Chandigarh", destinationName: "Manali", departureTime: "22:30", durationMinutes: 440, baseFare: 1299, seed: 231 },
  { id: "sst-dhm-ixc-01", modelIdx: 1, routeId: "route-dhm-ixc", originId: "dharamshala", destinationId: "chandigarh", originName: "Dharamshala", destinationName: "Chandigarh", departureTime: "10:15", durationMinutes: 375, baseFare: 849, seed: 241 },
  { id: "sst-mcl-del-01", modelIdx: 0, routeId: "route-mcl-del", originId: "mcleod-ganj", destinationId: "delhi", originName: "McLeod Ganj", destinationName: "Delhi", departureTime: "19:00", durationMinutes: 660, baseFare: 1549, seed: 251 },
  { id: "sst-dal-del-01", modelIdx: 0, routeId: "route-dal-del", originId: "dalhousie", destinationId: "delhi", originName: "Dalhousie", destinationName: "Delhi", departureTime: "18:15", durationMinutes: 675, baseFare: 1599, seed: 261 },
  { id: "sst-atq-del-01", modelIdx: 0, routeId: "route-atq-del", originId: "amritsar", destinationId: "delhi", originName: "Amritsar", destinationName: "Delhi", departureTime: "21:30", durationMinutes: 445, baseFare: 1199, seed: 271 },
];

export const BUS_SCHEDULES: BusSchedule[] = RAW_SCHEDULES.map((raw) => {
  const model = FLEET_MODELS[raw.modelIdx];
  const originCfg = CITY_POINTS[raw.originId] ?? CITY_POINTS.delhi;
  const destCfg = CITY_POINTS[raw.destinationId] ?? CITY_POINTS.dharamshala;

  const boardingPoints: BoardingDroppingPoint[] = originCfg.boarding.map((pt, i) => ({
    ...pt,
    type: "boarding",
    time: addMinutesToTime(raw.departureTime, i * 20),
  }));

  const arrivalTime = addMinutesToTime(raw.departureTime, raw.durationMinutes);
  const [depH, depM] = raw.departureTime.split(":").map(Number);
  const arrivalNextDay = depH * 60 + depM + raw.durationMinutes >= 1440;

  const droppingPoints: BoardingDroppingPoint[] = destCfg.dropping.map((pt, i) => ({
    ...pt,
    type: "dropping",
    time: addMinutesToTime(arrivalTime, -(destCfg.dropping.length - 1 - i) * 15),
  }));

  return {
    id: raw.id,
    busModelId: model.id,
    busName: model.name,
    category: model.category,
    isAC: model.isAC,
    isSleeper: model.isSleeper,
    layoutType: model.layoutType,
    routeId: raw.routeId,
    originId: raw.originId,
    destinationId: raw.destinationId,
    originName: raw.originName,
    destinationName: raw.destinationName,
    departureTime: raw.departureTime,
    arrivalTime,
    arrivalNextDay,
    duration: formatDuration(raw.durationMinutes),
    durationMinutes: raw.durationMinutes,
    baseFare: raw.baseFare,
    amenities: model.amenities,
    boardingPoints,
    droppingPoints,
    cancellationSummary: "Draft Demo Policy: Free cancellation preview up to 24h before departure",
    cancellationRules: [
      "Draft Policy (Subject to client approval): 24+ hours prior — 90% simulated refund.",
      "12 to 24 hours prior — 65% simulated refund.",
      "Under 12 hours — No simulated refund.",
    ],
    image: model.exteriorImage,
    interiorImage: model.interiorImage,
    seats: buildSeatMap(model.layoutType, raw.baseFare, raw.seed),
  };
});
