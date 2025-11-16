import supertest from "supertest";
import app from "../../src/app";
import httpStatus from "http-status";
import prisma from "../../src/database/index";

const api = supertest(app);

describe("GET /miles/:code", () => {
  beforeEach(async () => {
    await prisma.miles.deleteMany();
  });

  it("should return 404 if trip does not exist", async () => {
    const result = await api.get("/miles/NOPE123");

    expect(result.status).toBe(httpStatus.NOT_FOUND);
  });

  it("should return stored miles if code exists", async () => {
    await prisma.miles.create({
      data: {
        code: "EXIST123",
        miles: 9876
      }
    });

    const result = await api.get("/miles/EXIST123");

    expect(result.status).toBe(httpStatus.OK);
    expect(result.body).toEqual({
      id: expect.any(Number),
      code: "EXIST123",
      miles: 9876
    });
  });
});
