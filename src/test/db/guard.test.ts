import { describe, expect, it } from "vitest";
import { testDatabase } from "./guard";

const LOCAL = "postgres://postgres:test-password@localhost:54329/hampa_test";

describe("testDatabase", () => {
  it("accepts the local test database", () => {
    expect(testDatabase(LOCAL)).toEqual({
      host: "localhost",
      port: 54329,
      database: "hampa_test",
      username: "postgres",
      password: "test-password",
    });
  });

  it.each([undefined, ""])("refuses a missing address (%j)", (url) => {
    expect(() => testDatabase(url)).toThrow(/not set/);
  });

  it.each([
    "postgres://postgres:x@db.example.com:5432/hampa_test",
    "postgres://postgres:x@localhost.example.com:5432/hampa_test",
    "postgres://localhost:x@db.example.com:5432/hampa_test",
    "postgres://postgres:x@10.0.0.5:5432/hampa_test",
  ])("refuses another host: %s", (url) => {
    expect(() => testDatabase(url)).toThrow(/only run against localhost/);
  });

  it("refuses a list of hosts", () => {
    expect(() =>
      testDatabase("postgres://u:x@localhost:1,db.example.com:2/hampa_test"),
    ).toThrow();
  });

  it.each(["postgres", "hampa", "hampa_test_2", ""])(
    "refuses the database name %j",
    (name) => {
      expect(() =>
        testDatabase(`postgres://u:x@localhost:5432/${name}`),
      ).toThrow(/must be named hampa_test/);
    },
  );

  it("refuses parameters, which could change the host", () => {
    expect(() => testDatabase(`${LOCAL}?host=db.example.com`)).toThrow(
      /parameters/,
    );
  });

  it("refuses another protocol", () => {
    expect(() => testDatabase("https://localhost/hampa_test")).toThrow(
      /postgres:/,
    );
  });

  it("never repeats the address in an error", () => {
    const secret = "test-do-not-print";
    for (const url of [
      `postgres://u:${secret}@db.example.com/hampa_test`,
      `not a url ${secret}`,
    ]) {
      let message = "";
      try {
        testDatabase(url);
      } catch (error) {
        message = String(error);
      }
      expect(message).not.toBe("");
      expect(message).not.toContain(secret);
    }
  });
});
