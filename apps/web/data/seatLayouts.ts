import type { SeatAvailability, SeatDefinition, SeatLayoutType } from "@/types";

function deterministicStatus(seed: number, idx: number): SeatAvailability {
  const v = (seed * 31 + idx * 17) % 19;
  if (v === 1 || v === 4 || v === 7 || v === 11 || v === 15) return "booked";
  if (v === 9 || v === 14) return "reserved";
  return "available";
}

export function buildSeatMap(
  layoutType: SeatLayoutType,
  baseFare: number,
  seed: number
): SeatDefinition[] {
  const seats: SeatDefinition[] = [];

  if (layoutType === "sleeper-2x1") {
    // 6 rows x 3 berths per deck = 18 Lower + 18 Upper = 36 Berths
    const rows = 6;
    for (const deck of ["lower", "upper"] as const) {
      const prefix = deck === "lower" ? "L" : "U";
      let counter = 1;
      for (let r = 0; r < rows; r++) {
        // Col 0: single left berth, Col 1: double-left-side (middle/right side pair), Col 2: window right
        for (let c = 0; c < 3; c++) {
          const idx = (deck === "lower" ? 0 : 18) + r * 3 + c;
          const isSingle = c === 0;
          const fareAdj = deck === "lower" ? (isSingle ? 150 : 80) : isSingle ? 50 : 0;
          seats.push({
            id: `${prefix}${counter}`,
            number: `${prefix}${counter}`,
            deck,
            row: r,
            col: c,
            kind: "sleeper",
            isWindow: c === 0 || c === 2,
            fare: baseFare + fareAdj,
            status: deterministicStatus(seed, idx),
          });
          counter++;
        }
      }
    }
    return seats;
  }

  if (layoutType === "2x1-seater") {
    // 10 rows x 3 seats (2 left + aisle + 1 right) = 30 seats
    let counter = 1;
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 3; c++) {
        const idx = r * 3 + c;
        const isWindow = c === 0 || c === 2;
        seats.push({
          id: `S${counter}`,
          number: `S${counter}`,
          deck: "lower",
          row: r,
          col: c,
          kind: "seater",
          isWindow,
          fare: baseFare + (isWindow ? 50 : 0),
          status: deterministicStatus(seed, idx),
        });
        counter++;
      }
    }
    return seats;
  }

  // 2x2-seater: 11 rows x 4 seats = 44 seats
  let counter = 1;
  for (let r = 0; r < 11; r++) {
    for (let c = 0; c < 4; c++) {
      const idx = r * 4 + c;
      const isWindow = c === 0 || c === 3;
      seats.push({
        id: `A${counter}`,
        number: `A${counter}`,
        deck: "lower",
        row: r,
        col: c,
        kind: "seater",
        isWindow,
        fare: baseFare + (isWindow ? 30 : 0),
        status: deterministicStatus(seed, idx),
      });
      counter++;
    }
  }
  return seats;
}
