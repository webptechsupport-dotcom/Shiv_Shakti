import { Controller, Get, MessageEvent, Param, Query, Sse } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Observable } from "rxjs";
import { RedisService } from "../redis/redis.service";
import { SearchService } from "./search.service";

@ApiTags("Search & Trips")
@Controller()
export class SearchController {
  constructor(
    private readonly searchService: SearchService,
    private readonly redisService: RedisService
  ) {}

  @Get("cities")
  listCities() {
    return this.searchService.listCities();
  }

  @Get("trips/search")
  searchTrips(
    @Query("from") from?: string,
    @Query("to") to?: string,
    @Query("date") date?: string,
    @Query("ac") ac?: string,
    @Query("sleeper") sleeper?: string,
    @Query("sort") sort?: string
  ) {
    return this.searchService.searchTrips({ from, to, date, ac, sleeper, sort });
  }

  @Get("trips/:id")
  getTrip(@Param("id") id: string) {
    return this.searchService.getTrip(id);
  }

  @Get("trips/:id/seats")
  getTripSeats(@Param("id") id: string) {
    return this.searchService.getTripSeats(id);
  }

  @Sse("trips/:id/live-seats")
  liveSeats(@Param("id") tripId: string): Observable<MessageEvent> {
    return new Observable<MessageEvent>((subscriber) => {
      const channel = `trip:seats:${tripId}`;
      const handler = (ch: string, message: string) => {
        if (ch === channel) {
          subscriber.next({ data: JSON.parse(message) });
        }
      };
      this.redisService.subscriber.subscribe(channel).catch(() => undefined);
      this.redisService.subscriber.on("message", handler);

      return () => {
        this.redisService.subscriber.off("message", handler);
        this.redisService.subscriber.unsubscribe(channel).catch(() => undefined);
      };
    });
  }
}
