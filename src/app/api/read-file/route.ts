import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const p = url.searchParams.get('path');
    if (!p) return NextResponse.json({ error: 'path required' }, { status: 400 });

    // Resolve and ensure the requested path is inside the project root
    const projectRoot = process.cwd();
    const resolved = path.resolve(projectRoot, p);
    if (!resolved.startsWith(projectRoot)) {
      return NextResponse.json({ error: 'invalid path' }, { status: 400 });
    }

    // ensure file exists and is a file
    if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
      return NextResponse.json({ error: 'not found' }, { status: 404 });
    }

    const content = await fs.promises.readFile(resolved, 'utf8');
    return NextResponse.json({ content });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
