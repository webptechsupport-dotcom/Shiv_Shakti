import { BUS_SCHEDULES, CITIES, DESTINATIONS, FLEET_MODELS, POPULAR_ROUTES } from "@/data";
import type { BusSchedule, SearchFilters, SortOption } from "@/types";
import { getTimeWindow, parseTimeToMinutes } from "@/lib/utils";

export const busService = {
  getCities() {
    return CITIES;
  },

  getDestinations() {
    return DESTINATIONS;
  },

  getPopularRoutes() {
    return POPULAR_ROUTES;
  },

  getFleetModels() {
    return FLEET_MODELS;
  },

  getScheduleById(id: string): BusSchedule | undefined {
    return BUS_SCHEDULES.find((s) => s.id === id);
  },

  searchBuses(originId: string, destinationId: string): BusSchedule[] {
    if (!originId && !destinationId) return BUS_SCHEDULES;
    return BUS_SCHEDULES.filter((bus) => {
      const matchOrigin = originId ? bus.originId === originId : true;
      const matchDest = destinationId ? bus.destinationId === destinationId : true;
      return matchOrigin && matchDest;
    });
  },

  filterAndSort(
    buses: BusSchedule[],
    filters: SearchFilters,
    sortBy: SortOption
  ): BusSchedule[] {
    const filtered = buses.filter((bus) => {
      if (
        bus.baseFare < filters.priceRange[0] ||
        bus.baseFare > filters.priceRange[1]
      ) {
        return false;
      }

      if (filters.departureWindows.length > 0) {
        const w = getTimeWindow(bus.departureTime);
        if (!filters.departureWindows.includes(w)) return false;
      }

      if (filters.arrivalWindows.length > 0) {
        const w = getTimeWindow(bus.arrivalTime);
        if (!filters.arrivalWindows.includes(w)) return false;
      }

      if (filters.acTypes.length > 0) {
        const isMatch =
          (filters.acTypes.includes("ac") && bus.isAC) ||
          (filters.acTypes.includes("non-ac") && !bus.isAC);
        if (!isMatch) return false;
      }

      if (filters.seatTypes.length > 0) {
        const isMatch =
          (filters.seatTypes.includes("sleeper") && bus.isSleeper) ||
          (filters.seatTypes.includes("seater") && !bus.isSleeper);
        if (!isMatch) return false;
      }

      if (
        filters.categories.length > 0 &&
        !filters.categories.includes(bus.category)
      ) {
        return false;
      }

      if (filters.amenities.length > 0) {
        const hasAll = filters.amenities.every((a) =>
          bus.amenities.includes(a)
        );
        if (!hasAll) return false;
      }

      if (filters.boardingPoints.length > 0) {
        const hasAny = bus.boardingPoints.some((bp) =>
          filters.boardingPoints.includes(bp.name)
        );
        if (!hasAny) return false;
      }

      if (filters.droppingPoints.length > 0) {
        const hasAny = bus.droppingPoints.some((dp) =>
          filters.droppingPoints.includes(dp.name)
        );
        if (!hasAny) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case "lowest-price":
          return a.baseFare - b.baseFare;
        case "highest-price":
          return b.baseFare - a.baseFare;
        case "earliest-departure":
          return (
            parseTimeToMinutes(a.departureTime) -
            parseTimeToMinutes(b.departureTime)
          );
        case "shortest-duration":
          return a.durationMinutes - b.durationMinutes;
        case "most-seats": {
          const availA = a.seats.filter((s) => s.status === "available").length;
          const availB = b.seats.filter((s) => s.status === "available").length;
          return availB - availA;
        }
        default:
          return 0;
      }
    });

    return sorted;
  },
};
