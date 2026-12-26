import crypto from "crypto";
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import {
  DOCUMENT_TYPES,
  DOCUMENT_TYPE_META,
  IDENTITY_BUCKET,
  MAX_IDENTITY_FILE_BYTES,
  maskDocumentNumber,
  sniffIdentityFile,
  validateDocumentNumber,
  type IdentityDocumentType,
} from "@/lib/verification";

function hashDocumentNumber(
  docType: IdentityDocumentType,
  normalized: string,
): string {
  const secret =
    process.env.IDENTITY_HASH_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    (process.env.NODE_ENV === "production" ? "" : "dev-only-identity-salt");
  if (!secret) {
    throw new Error("IDENTITY_HASH_SECRET or SUPABASE_SERVICE_ROLE_KEY is required");
  }
  return crypto
    .createHmac("sha256", secret)
    .update(`${docType}:${normalized}`)
    .digest("hex");
}

function isValidDocType(val: string): val is IdentityDocumentType {
  return (DOCUMENT_TYPES as readonly string[]).includes(val);
}

export async function GET() {
  try {
    const { user } = await requireUser();

    const [{ data: profile }, { data: record, error }] = await Promise.all([
      supabaseAdmin
        .from("profiles")
        .select("role, onboarding_completed, verification_status, name, full_name")
        .eq("id", user.id)
        .maybeSingle(),
      supabaseAdmin
        .from("identity_verifications")
        .select(
          "id, document_type, full_name_on_id, document_number_masked, status, rejection_reason, submitted_at, reviewed_at, updated_at, back_storage_path",
        )
        .eq("user_id", user.id)
        .maybeSingle(),
    ]);

    if (error) {
      if (error.code === "42P01") {
        return NextResponse.json(
          {
            error:
              "Identity verification table not found. Apply supabase/migrations/20261223000000_identity_verification.sql in Supabase first.",
          },
          { status: 503 },
        );
      }
      throw error;
    }

    return NextResponse.json({
      verification_status:
        record?.status || profile?.verification_status || "UNVERIFIED",
      onboarding_completed: Boolean(profile?.onboarding_completed),
      role: profile?.role || "STUDENT",
      default_name: profile?.full_name || profile?.name || "",
      verification: record
        ? {
            id: record.id,
            document_type: record.document_type,
            full_name_on_id: record.full_name_on_id,
            document_number_masked: record.document_number_masked,
            status: record.status,
            rejection_reason: record.rejection_reason,
            submitted_at: record.submitted_at,
            reviewed_at: record.reviewed_at,
            has_back_image: Boolean(record.back_storage_path),
          }
        : null,
    });
  } catch (e: any) {
    const status = e?.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json(
      { error: status === 401 ? "Authentication required" : "Unable to load verification status" },
      { status },
    );
  }
}

export async function POST(req: Request) {
  const uploadedPaths: string[] = [];
  try {
    const { user } = await requireUser();

    const limit = checkRateLimit(`${user.id}:identity-verification`, 6, 300);
    if (!limit.allowed) return rateLimitResponse(limit);

    const form = await req.formData();
    const rawDocType = String(form.get("document_type") || "").trim().toUpperCase();
    const fullNameOnId = String(form.get("full_name_on_id") || "").trim();
    const rawDocNumber = String(form.get("document_number") || "").trim();
    const consent = String(form.get("consent") || "").toLowerCase();
    const frontFile = form.get("front_file");
    const backFile = form.get("back_file");

    if (!isValidDocType(rawDocType)) {
      return NextResponse.json(
        { error: "Select a valid ID type (Aadhaar, PAN, Voter ID, or Passport)." },
        { status: 400 },
      );
    }

    if (fullNameOnId.length < 2 || fullNameOnId.length > 120) {
      return NextResponse.json(
        { error: "Enter your full name exactly as shown on your ID card." },
        { status: 400 },
      );
    }

    if (consent !== "true" && consent !== "1" && consent !== "on") {
      return NextResponse.json(
        { error: "Please accept the identity verification consent statement." },
        { status: 400 },
      );
    }

    const docCheck = validateDocumentNumber(rawDocType, rawDocNumber);
    if (!docCheck.valid) {
      return NextResponse.json({ error: docCheck.error }, { status: 400 });
    }

    if (!(frontFile instanceof File) || frontFile.size <= 0) {
      return NextResponse.json(
        { error: "Upload a clear image or PDF of the front side of your ID card." },
        { status: 400 },
      );
    }
    if (frontFile.size > MAX_IDENTITY_FILE_BYTES) {
      return NextResponse.json(
        { error: "Front ID file must be 2 MB or smaller." },
        { status: 400 },
      );
    }

    const meta = DOCUMENT_TYPE_META[rawDocType];
    const hasBack = backFile instanceof File && backFile.size > 0;
    if (meta.requiresBack && !hasBack) {
      return NextResponse.json(
        { error: `Please upload the back side of your ${meta.label}.` },
        { status: 400 },
      );
    }
    if (hasBack && (backFile as File).size > MAX_IDENTITY_FILE_BYTES) {
      return NextResponse.json(
        { error: "Back ID file must be 2 MB or smaller." },
        { status: 400 },
      );
    }

    // Check existing record so approved users cannot overwrite without admin action
    const { data: existing, error: existingErr } = await supabaseAdmin
      .from("identity_verifications")
      .select("id, status, front_storage_path, back_storage_path")
      .eq("user_id", user.id)
      .maybeSingle();

    if (existingErr) {
      if (existingErr.code === "42P01") {
        return NextResponse.json(
          {
            error:
              "Identity verification table not found. Apply supabase/migrations/20261223000000_identity_verification.sql in Supabase first.",
          },
          { status: 503 },
        );
      }
      throw existingErr;
    }

    if (existing?.status === "APPROVED") {
      return NextResponse.json(
        { error: "Your identity is already verified." },
        { status: 409 },
      );
    }

    // Check duplicate document hash across other accounts
    const docHash = hashDocumentNumber(rawDocType, docCheck.normalized);
    const { data: duplicate } = await supabaseAdmin
      .from("identity_verifications")
      .select("user_id")
      .eq("document_type", rawDocType)
      .eq("document_number_hash", docHash)
      .in("status", ["PENDING", "APPROVED"])
      .neq("user_id", user.id)
      .maybeSingle();

    if (duplicate) {
      return NextResponse.json(
        {
          error:
            "This ID document is already linked to another account. Contact support if you believe this is a mistake.",
        },
        { status: 409 },
      );
    }

    // Magic-byte verification for front side
    const frontBytes = new Uint8Array(await frontFile.arrayBuffer());
    const frontKind = sniffIdentityFile(frontBytes);
    if (!frontKind) {
      return NextResponse.json(
        { error: "Front file must be a valid JPG, PNG, WebP image, or PDF document." },
        { status: 400 },
      );
    }

    // Magic-byte verification for optional back side
    let backBytes: Uint8Array | null = null;
    let backKind: ReturnType<typeof sniffIdentityFile> = null;
    if (hasBack) {
      backBytes = new Uint8Array(await (backFile as File).arrayBuffer());
      backKind = sniffIdentityFile(backBytes);
      if (!backKind) {
        return NextResponse.json(
          { error: "Back file must be a valid JPG, PNG, WebP image, or PDF document." },
          { status: 400 },
        );
      }
    }

    // Upload private files using server-side service role (no public URLs)
    const frontPath = `${user.id}/front-${crypto.randomUUID()}.${frontKind.ext}`;
    const { error: frontUploadErr } = await supabaseAdmin.storage
      .from(IDENTITY_BUCKET)
      .upload(frontPath, frontBytes, {
        contentType: frontKind.mime,
        upsert: false,
      });
    if (frontUploadErr) {
      return NextResponse.json(
        { error: `Could not upload front ID document: ${frontUploadErr.message}` },
        { status: 500 },
      );
    }
    uploadedPaths.push(frontPath);

    let backPath: string | null = null;
    if (backBytes && backKind) {
      backPath = `${user.id}/back-${crypto.randomUUID()}.${backKind.ext}`;
      const { error: backUploadErr } = await supabaseAdmin.storage
        .from(IDENTITY_BUCKET)
        .upload(backPath, backBytes, {
          contentType: backKind.mime,
          upsert: false,
        });
      if (backUploadErr) {
        await supabaseAdmin.storage.from(IDENTITY_BUCKET).remove(uploadedPaths).catch(() => {});
        return NextResponse.json(
          { error: `Could not upload back ID document: ${backUploadErr.message}` },
          { status: 500 },
        );
      }
      uploadedPaths.push(backPath);
    }

    const now = new Date().toISOString();
    const maskedNumber = maskDocumentNumber(rawDocType, docCheck.normalized);

    const { data: saved, error: upsertErr } = await supabaseAdmin
      .from("identity_verifications")
      .upsert(
        {
          user_id: user.id,
          document_type: rawDocType,
          full_name_on_id: fullNameOnId,
          document_number_masked: maskedNumber,
          document_number_hash: docHash,
          front_storage_path: frontPath,
          back_storage_path: backPath,
          status: "PENDING",
          consent_accepted_at: now,
          rejection_reason: null,
          reviewed_by: null,
          reviewed_at: null,
          submitted_at: now,
          updated_at: now,
        },
        { onConflict: "user_id" },
      )
      .select(
        "id, document_type, full_name_on_id, document_number_masked, status, rejection_reason, submitted_at, reviewed_at, back_storage_path",
      )
      .single();

    if (upsertErr) {
      await supabaseAdmin.storage.from(IDENTITY_BUCKET).remove(uploadedPaths).catch(() => {});
      if (upsertErr.code === "23505") {
        return NextResponse.json(
          { error: "This ID document is already linked to another account." },
          { status: 409 },
        );
      }
      throw upsertErr;
    }

    await supabaseAdmin
      .from("profiles")
      .update({ verification_status: "PENDING", updated_at: now })
      .eq("id", user.id);

    // Clean up replaced previous document files (best-effort)
    const oldPaths = [existing?.front_storage_path, existing?.back_storage_path].filter(
      (p): p is string => Boolean(p),
    );
    if (oldPaths.length > 0) {
      await supabaseAdmin.storage.from(IDENTITY_BUCKET).remove(oldPaths).catch(() => {});
    }

    return NextResponse.json(
      {
        ok: true,
        verification_status: "PENDING",
        verification: {
          id: saved.id,
          document_type: saved.document_type,
          full_name_on_id: saved.full_name_on_id,
          document_number_masked: saved.document_number_masked,
          status: saved.status,
          rejection_reason: saved.rejection_reason,
          submitted_at: saved.submitted_at,
          reviewed_at: saved.reviewed_at,
          has_back_image: Boolean(saved.back_storage_path),
        },
      },
      { status: 201 },
    );
  } catch (e: any) {
    if (uploadedPaths.length > 0) {
      await supabaseAdmin.storage.from(IDENTITY_BUCKET).remove(uploadedPaths).catch(() => {});
    }
    const status = e?.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json(
      {
        error:
          status === 401
            ? "Authentication required"
            : "Unable to submit identity verification",
      },
      { status },
    );
  }
}
