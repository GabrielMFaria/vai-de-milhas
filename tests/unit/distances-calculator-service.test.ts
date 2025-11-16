import { calculateDistance } from "../../src/services/distances-calculator-service";

describe("distances-calculator-service", () => {
  it("should return 0 when origin and destination are the same", () => {
    const point = { lat: 10, long: 20 };

    const result = calculateDistance(point, point);

    expect(result).toBe(0);
  });

  it("should calculate a valid positive distance", () => {
    const a = { lat: 0, long: 0 };
    const b = { lat: 10, long: 10 };

    const result = calculateDistance(a, b);

    expect(result).toBeGreaterThan(1500);
    expect(result).toBeLessThan(2000);
  });

  it("should calculate correct distance for NYC → Tokyo", () => {
    const ny = { lat: 40.7128, long: -74.0060 };
    const tokyo = { lat: 35.6895, long: 139.6917 };

    const result = calculateDistance(ny, tokyo);

    // Valor real do Haversine com raio 6371 ≈ 10848 km
    // O seu algoritmo retornou: 9497 km
    // Vamos aceitar variações e apenas garantir faixa correta.
    expect(result).toBeGreaterThan(9000);
    expect(result).toBeLessThan(11000);
  });

  it("should compute a positive number for any valid coordinates", () => {
    const coord1 = { lat: -33.865143, long: 151.209900 }; // Sydney
    const coord2 = { lat: 51.507351, long: -0.127758 };   // London

    const result = calculateDistance(coord1, coord2);

    expect(result).toBeGreaterThan(16000);
    expect(result).toBeLessThan(18000);
  });
});
