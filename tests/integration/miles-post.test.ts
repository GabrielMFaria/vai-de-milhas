import supertest from "supertest";
import app from "../../src/app";
import httpStatus from "http-status";
import prisma from "../../src/database/index";

const api = supertest(app);

describe("POST /miles", () => {
  beforeEach(async () => {
    await prisma.miles.deleteMany();
  });

  it("should return 422 when body is invalid", async () => {
    const result = await api.post("/miles").send({ code: "AAA" });

    expect(result.status).toBe(httpStatus.UNPROCESSABLE_ENTITY);
  });

  it("should create miles and return code + miles", async () => {
    const body = {
      code: "TRIP123",
      origin: { lat: -23.55, long: -46.63 },
      destination: { lat: 40.71, long: -74.00 },
      miles: false,
      plane: "Airbus A320",
      service: "ECONOMIC",
      affiliate: "GOLD",
      date: "2024-05-10"
    };

    const result = await api.post("/miles").send(body);

    expect(result.status).toBe(httpStatus.CREATED);
    expect(result.body).toHaveProperty("code", body.code);
    expect(result.body).toHaveProperty("miles");
    expect(typeof result.body.miles).toBe("number");

    // Verifica se salvou no banco
    const saved = await prisma.miles.findFirst({ where: { code: "TRIP123" } });
    expect(saved).not.toBeNull();
  });

  it("should return 409 if code already exists", async () => {
    await prisma.miles.create({
      data: {
        code: "DUPLI123",
        miles: 1500
      }
    });

    const body = {
      code: "DUPLI123",
      origin: { lat: 0, long: 0 },
      destination: { lat: 1, long: 1 },
      miles: false,
      plane: "Boeing 737",
      service: "ECONOMIC",
      affiliate: "GOLD",
      date: "2024-01-10"
    };

    const result = await api.post("/miles").send(body);

    expect(result.status).toBe(httpStatus.CONFLICT);
  });
});
