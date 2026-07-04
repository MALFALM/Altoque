process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test_secret_for_altoque_security_suite_12345";
process.env.CORS_ORIGIN = "http://localhost:5173";

const jwt = require("jsonwebtoken");
const request = require("supertest");

jest.mock("../src/config/db", () => ({
  query: jest.fn(),
  getConnection: jest.fn()
}));

const pool = require("../src/config/db");
const app = require("../src/app");

function clientToken() {
  return jwt.sign(
    { id_user: 1, username: "cliente@altoque.test", rol: "client" },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
}

describe("controles basicos de seguridad", () => {
  beforeEach(() => {
    pool.query.mockReset();
  });

  test("no expone la cabecera X-Powered-By y aplica cabeceras de seguridad", async () => {
    const response = await request(app).get("/health").expect(200);

    expect(response.headers["x-powered-by"]).toBeUndefined();
    expect(response.headers["x-content-type-options"]).toBe("nosniff");
  });

  test("rechaza login con credenciales inexistentes", async () => {
    pool.query.mockResolvedValueOnce([[]]);

    const response = await request(app)
      .post("/api/auth/login")
      .send({ username: "nadie@altoque.test", password: "Password123" })
      .expect(401);

    expect(response.body.message).toBe("Credenciales incorrectas");
  });

  test("bloquea rutas privadas sin token", async () => {
    const response = await request(app).get("/api/auth/users").expect(401);

    expect(response.body.success).toBe(false);
  });

  test("bloquea usuario client en rutas admin", async () => {
    const response = await request(app)
      .get("/api/auth/users")
      .set("Authorization", `Bearer ${clientToken()}`)
      .expect(403);

    expect(response.body.success).toBe(false);
  });
});

describe("simulacion de credito", () => {
  test("genera cronograma con datos validos", async () => {
    const response = await request(app)
      .post("/api/creditos/simular")
      .send({
        vehiclePrice: 100000,
        downPaymentPercentage: 20,
        periods: 12,
        rateType: "TEA",
        rateValue: 14,
        hasVehicularInsurance: false,
        hasDesgravamen: false,
        hasPortes: false
      })
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.summary.loanAmount).toBe(80000);
    expect(response.body.schedule).toHaveLength(12);
  });

  test("rechaza simulacion con datos incompletos", async () => {
    const response = await request(app)
      .post("/api/creditos/simular")
      .send({ vehiclePrice: 100000, periods: 12 })
      .expect(400);

    expect(response.body.success).toBe(false);
  });
});
