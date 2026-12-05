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
    if (spec === "@/lib/supabase/admin") {
      return { supabaseAdmin: {} };
    }
    return require(spec);
  };
  const fn = new Function("exports", "require", "module", outputText);
  fn(mod.exports, localRequire, mod);
  return mod.exports;
}

const { buildAuthCallbackUrl, isReferralAdminEmail, normalizeReferralCode } = loadTsModule("lib/auth/domain.ts");

console.log("=== REFERRAL SYSTEM VERIFICATION ===");

assert.strictEqual(normalizeReferralCode(" spring26 "), "SPRING26");
assert.strictEqual(normalizeReferralCode("ibf_campus-01"), "IBF_CAMPUS-01");
assert.strictEqual(normalizeReferralCode("ab"), null);
assert.strictEqual(normalizeReferralCode("bad code!"), null);
console.log("  ✓ Referral code normalization & format validation verified");

const cbWithRef = buildAuthCallbackUrl(
  "http://localhost:3000",
  "/auth/choose-role",
  "spring26",
);
assert.ok(cbWithRef.includes("ref=SPRING26"), "Callback URL must carry ref=SPRING26");
const cbNoRef = buildAuthCallbackUrl(
  "http://localhost:3000",
  "/auth/choose-role",
  "invalid!!",
);
assert.ok(!cbNoRef.includes("ref="), "Invalid referral code must be omitted");
console.log("  ✓ OAuth callback URL propagation verified");

const mwSrc = readFileSync(join(root, "middleware.ts"), "utf8");
assert.ok(mwSrc.includes('"/admin"'), "Middleware must protect /admin routes");
assert.ok(
  mwSrc.includes("isReferralAdminEmail(userEmail)"),
  "Middleware must restrict /admin/* to authorized referral admin email",
);

const adminPageSrc = readFileSync(
  join(root, "app", "admin", "referrals", "page.tsx"),
  "utf8",
);
assert.ok(
  adminPageSrc.includes("requireReferralAdmin") &&
    adminPageSrc.includes("notFound()"),
  "Admin referrals page must enforce requireReferralAdmin server-side and return 404 to non-admins",
);

const adminRouteSrc = readFileSync(
  join(root, "app", "api", "admin", "referrals", "route.ts"),
  "utf8",
);
assert.ok(
  adminRouteSrc.includes("requireReferralAdmin"),
  "Admin referral API must enforce requireReferralAdmin",
);

const adminIdRouteSrc = readFileSync(
  join(root, "app", "api", "admin", "referrals", "[id]", "route.ts"),
  "utf8",
);
assert.ok(
  adminIdRouteSrc.includes("requireReferralAdmin") &&
    adminIdRouteSrc.includes("z.string().uuid()"),
  "Admin referral [id] API must enforce requireReferralAdmin and UUID validation",
);

const claimRouteSrc = readFileSync(
  join(root, "app", "api", "referrals", "claim", "route.ts"),
  "utf8",
);
assert.ok(
  claimRouteSrc.includes("checkRateLimit"),
  "Referral claim API must enforce rate limiting",
);

const migrationSrc = readFileSync(
  join(root, "supabase", "migrations", "20261205000000_referral_codes.sql"),
  "utf8",
);
assert.ok(
  migrationSrc.includes("REVOKE ALL ON public.referral_codes, public.referral_signups FROM anon, authenticated"),
  "Migration must revoke all anon/authenticated access from referral tables",
);

assert.strictEqual(isReferralAdminEmail("aadityamehra289@gmail.com"), true);
assert.strictEqual(isReferralAdminEmail("AadityaMehra289@gmail.com"), true);
assert.strictEqual(isReferralAdminEmail("siddeshnwagh01@gmail.com"), true);
assert.strictEqual(isReferralAdminEmail("SiddeshNWagh01@gmail.com"), true);
assert.strictEqual(isReferralAdminEmail("someone@gmail.com"), false);
assert.strictEqual(isReferralAdminEmail(null), false);
console.log("  ✓ Admin route, middleware, SSR gate, rate-limit, and RLS hardening verified");
