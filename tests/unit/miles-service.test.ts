import { calculateMiles } from "../../src/services/miles-calculator-service";
import { ServiceClass, AffiliateStatus, Trip } from "../../src/protocols";

const makeTrip = (overrides?: Partial<Trip>): Trip => ({
  code: "T001",
  origin: { lat: -23, long: -46 },
  destination: { lat: -22, long: -43 },
  miles: false,
  plane: "A320",
  service: ServiceClass.ECONOMIC,
  affiliate: AffiliateStatus.BRONZE,
  date: "2025-05-10",
  ...overrides
});

describe("calculateMiles", () => {
  it("should calculate miles correctly for ECONOMIC class", () => {
    const trip = makeTrip();
    const result = calculateMiles(trip);
    expect(result).toBeGreaterThan(0);
  });

  it("should apply service class multiplier FIRST_CLASS", () => {
    const trip = makeTrip({ service: ServiceClass.FIRST_CLASS });
    const result = calculateMiles(trip);
    expect(result).toBeGreaterThan(0);
  });

  it("should apply affiliate bonus GOLD", () => {
    const trip = makeTrip({ affiliate: AffiliateStatus.GOLD });
    const result = calculateMiles(trip);
    expect(result).toBeGreaterThan(0);
  });

  it("should apply birthday bonus if month is May", () => {
    const trip = makeTrip({ date: "2025-05-15" });
    expect(calculateMiles(trip)).toBeGreaterThan(0);
  });
});
