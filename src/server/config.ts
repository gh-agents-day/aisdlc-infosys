import fs from 'node:fs';
import path from 'node:path';

function readPackageVersion(): string {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8'));
    return pkg.version ?? '0.0.0';
  } catch {
    return '0.0.0';
  }
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  version: process.env.APP_VERSION ?? readPackageVersion(),
  commit: process.env.GIT_SHA ?? 'local',
  environment: process.env.APP_ENV ?? 'development',
  dataFile: process.env.DATA_FILE ?? path.resolve(process.cwd(), 'data', 'neon-drift.json'),
  replayDir: process.env.REPLAY_DIR ?? path.resolve(process.cwd(), 'replays'),
  staticDir: path.resolve(process.cwd(), 'dist', 'public'),
};
