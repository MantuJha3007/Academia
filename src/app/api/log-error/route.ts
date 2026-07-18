import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const logPath = path.join(process.cwd(), 'local-error.log');
    fs.appendFileSync(logPath, `\n\n--- [${new Date().toISOString()}] ---\n${JSON.stringify(data, null, 2)}\n`);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ success: false });
  }
}
