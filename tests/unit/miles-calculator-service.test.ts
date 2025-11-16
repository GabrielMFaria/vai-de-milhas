import { faker } from "@faker-js/faker";
import * as distanceService from "../../src/services/distances-calculator-service";
import { calculateMiles } from "../../src/services/miles-calculator-service";
import { Trip, AffiliateStatus, ServiceClass } from "../../src/protocols";

function tripFactory(params: Partial<Trip> = {}): Trip {
  return {
    code: params.code ?? faker.string.alphanumeric(6),

    origin: params.origin ?? {
      lat: faker.number.float({ min: -90, max: 90 }),
      long: faker.number.float({ min: -180, max: 180 })
    },

    destination: params.destination ?? {
      lat: faker.number.float({ min: -90, max: 90 }),
      long: faker.number.float({ min: -180, max: 180 })
    },

    miles: params.miles ?? false,
    plane: params.plane ?? faker.airline.airplane().name,

    // Correção → usar ENUMS, não strings
    service: params.service ?? ServiceClass.ECONOMIC,
    affiliate: params.affiliate ?? AffiliateStatus.BRONZE,

    date: params.date ?? "2024-06-15",
  };
}

describe("calculateMiles Service", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("should return 0 miles if trip was paid using miles", () => {
    const trip = tripFactory({ miles: true });

    const result = calculateMiles(trip);

    expect(result).toBe(0);
  });

  it("should calculate base miles based on distance", () => {
    jest.spyOn(distanceService, "calculateDistance").mockReturnValue(1000);

    const trip = tripFactory({ miles: false });

    const result = calculateMiles(trip);

    expect(result).toBe(1000);
  });

  it("should apply service class multiplier correctly", () => {
    jest.spyOn(distanceService, "calculateDistance").mockReturnValue(1000);

    const trip = tripFactory({
      service: ServiceClass.EXECUTIVE, // 1.5x
    });

    const result = calculateMiles(trip);

    expect(result).toBe(1500);
  });

  it("should apply affiliate bonus correctly", () => {
    jest.spyOn(distanceService, "calculateDistance").mockReturnValue(1000);

    const trip = tripFactory({
      affiliate: AffiliateStatus.GOLD, // 25%
    });

    const result = calculateMiles(trip);

    // base 1000 * 1.25 = 1250
    expect(result).toBe(1250);
  });

  it("should apply birthday bonus only in May", () => {
    jest.spyOn(distanceService, "calculateDistance").mockReturnValue(1000);

    const trip = tripFactory({
      date: "2024-05-10", // MAY
    });

    const result = calculateMiles(trip);

    // birthday bonus = 10%
    expect(result).toBe(1100);
  });

  it("should apply all bonuses and multipliers together (full scenario)", () => {
    jest.spyOn(distanceService, "calculateDistance").mockReturnValue(2000);

    const trip = tripFactory({
      service: ServiceClass.FIRST_CLASS,     // 2x
      affiliate: AffiliateStatus.PLATINUM,   // +50%
      date: "2024-05-22",                   // +10%
    });

    // Step by step:
    // base = 2000 * 2 = 4000
    // + affiliate bonus = 4000 + 2000 = 6000
    // + birthday bonus = 6000 + 600 = 6600

    const result = calculateMiles(trip);

    expect(result).toBe(6600);
  });

  it("should round the final value", () => {
    jest.spyOn(distanceService, "calculateDistance").mockReturnValue(1234.56);

    const trip = tripFactory({});

    const result = calculateMiles(trip);

    expect(result).toBe(Math.round(1234.56));
  });
});
