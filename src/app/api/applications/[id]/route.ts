import { NextResponse } from "next/server";
import { UpdateApplicationSchema } from "@/types/application";
import {
  deleteApplicationRecord,
  getApplicationById,
  getApplicationCounts,
  updateApplicationRecord,
} from "@/lib/db";

export const runtime = "nodejs";

function parseId(raw: string): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "Invalid application ID." }, { status: 400 });
  }

  const application = getApplicationById(id);
  if (!application) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }

  return NextResponse.json({ application });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) {
      return NextResponse.json({ error: "Invalid application ID." }, { status: 400 });
    }

    const body = await request.json();
    const parsed = UpdateApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid update payload.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const updated = updateApplicationRecord(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }

    const counts = getApplicationCounts();
    return NextResponse.json({ application: updated, counts });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update application";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "Invalid application ID." }, { status: 400 });
  }

  const deleted = deleteApplicationRecord(id);
  if (!deleted) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }

  const counts = getApplicationCounts();
  return NextResponse.json({ deleted: true, id, counts });
}
