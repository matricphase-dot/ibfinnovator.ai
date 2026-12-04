import assert from "node:assert";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

function loadTsModule(relPath) {
  const fullPath = join(root, relPath);
  const source = readFileSync(fullPath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  const mod = { exports: {} };
  const localRequire = (spec) => {
    if (spec === "./security/url" || spec === "@/lib/security/url") {
      return loadTsModule("lib/security/url.ts");
    }
    return require(spec);
  };
  const fn = new Function("exports", "require", "module", outputText);
  fn(mod.exports, localRequire, mod);
  return mod.exports;
}

const {
  computePortfolioCompleteness,
  createSlideFromTemplate,
  createStarterPitchDeck,
  linksPayloadSchema,
  parsePortfolioEnvelope,
} = loadTsModule("lib/portfolio.ts");

console.log("=== PORTFOLIO & PITCH DECK BUILDER VERIFICATION ===");

// 1. Legacy BioLink[] array parsing & URL sanitization
const legacyParsed = parsePortfolioEnvelope([
  { title: "GitHub", url: "https://github.com/founder" },
  { title: "Bad XSS", url: "javascript:alert(1)" },
]);
assert.strictEqual(legacyParsed.version, 2);
assert.strictEqual(legacyParsed.links.length, 1);
assert.strictEqual(legacyParsed.links[0].title, "GitHub");
console.log("  ✓ Legacy BioLink[] array parsed & unsafe URLs stripped");

// 2. Starter Pitch Deck generation from profile context
const starter = createStarterPitchDeck({
  companyName: "NovaMesh",
  tagline: "Autonomous observability for distributed robotics",
  round: "Pre-Seed",
  industry: "Robotics Infra",
  fullName: "Aarav Mehta",
  skills: ["Rust", "ROS2", "TypeScript"],
  projects: [
    {
      id: "p1",
      title: "MeshTrace",
      role: "Founder",
      status: "Beta",
      summary: "Zero-overhead telemetry collector",
      impact: "18 robotics labs testing",
      techStack: ["Rust", "WebGPU"],
      featured: true,
    },
  ],
});
assert.strictEqual(starter.enabled, true);
assert.strictEqual(starter.slides.length, 10);
assert.strictEqual(starter.slides[0].type, "cover");
assert.strictEqual(starter.slides[0].title, "NovaMesh");
console.log("  ✓ Starter 10-slide pitch deck generated from profile context");

// 3. Zod validation accepts valid v2 envelope & rejects unsafe URLs
const validEnvelope = {
  ...legacyParsed,
  pitchDeck: starter,
};
const okResult = linksPayloadSchema.safeParse(validEnvelope);
assert.strictEqual(okResult.success, true, "Valid v2 envelope must pass schema");

const badEnvelope = {
  ...validEnvelope,
  portfolio: {
    ...validEnvelope.portfolio,
    socials: {
      ...validEnvelope.portfolio.socials,
      website: "javascript:alert(1)",
    },
  },
};
const badResult = linksPayloadSchema.safeParse(badEnvelope);
assert.strictEqual(badResult.success, false, "Unsafe social URL must be rejected");
console.log("  ✓ Zod envelope validation & https-only enforcement verified");

// 4. Custom slide template & completeness scoring
const customSlide = createSlideFromTemplate("ask", 11);
assert.strictEqual(customSlide.type, "ask");
const score = computePortfolioCompleteness({
  fullName: "Aarav Mehta",
  username: "aarav",
  headline: "Building NovaMesh",
  bio: "Robotics infra builder.",
  skillsCount: 3,
  linksCount: 1,
  envelope: validEnvelope,
});
assert.ok(score.score > 50, "Completeness score should reflect populated sections");
console.log(`  ✓ Completeness scoring verified (${score.score}%)`);
