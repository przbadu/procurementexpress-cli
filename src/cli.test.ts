import { describe, it, expect } from "vitest";
import { createProgram } from "./cli.js";

describe("createProgram", () => {
  it("creates a program named pex", () => {
    const program = createProgram();
    expect(program.name()).toBe("pex");
  });

  it("has global options", () => {
    const program = createProgram();
    const opts = program.opts();
    expect(program.options.map((o) => o.long)).toContain("--format");
    expect(program.options.map((o) => o.long)).toContain("--token");
    expect(program.options.map((o) => o.long)).toContain("--company-id");
    expect(program.options.map((o) => o.long)).toContain("--api-version");
  });
});
