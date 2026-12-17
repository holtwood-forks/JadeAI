import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function legacyShareRemoved() {
  return NextResponse.json(
    { error: 'Legacy single-share links have been removed. Use the multi-share API instead.' },
    { status: 410 },
  );
}

export async function GET() {
  return legacyShareRemoved();
}

export async function POST() {
  return legacyShareRemoved();
}

export async function DELETE() {
  return legacyShareRemoved();
}
