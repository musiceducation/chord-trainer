import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../..', import.meta.url));

describe('Android Play packaging', () => {
  const gradle = readFileSync(resolve(root, 'android/app/build.gradle'), 'utf8');
  const variables = readFileSync(resolve(root, 'android/variables.gradle'), 'utf8');
  const manifest = readFileSync(resolve(root, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
  const gitignore = readFileSync(resolve(root, '.gitignore'), 'utf8');

  it('keeps the iOS application id and the 1.0.7 build number', () => {
    expect(gradle).toMatch(/applicationId "com\.musiceducation\.chordtrainer"/);
    expect(gradle).toMatch(/versionName "1\.0\.7"/);
    expect(gradle).toMatch(/versionCode 18/);
    expect(manifest).toMatch(/com\.android\.vending\.BILLING/);
  });

  it('targets Android 16 for a new Play app', () => {
    expect(variables).toMatch(/minSdkVersion = 24/);
    expect(variables).toMatch(/compileSdkVersion = 36/);
    expect(variables).toMatch(/targetSdkVersion = 36/);
  });

  it('does not commit a Play upload key', () => {
    expect(gitignore).toMatch(/keystore\.properties/);
    expect(gitignore).toMatch(/\*\.keystore/);
    expect(gitignore).toMatch(/\*\.jks/);
    expect(gradle).toMatch(/signingConfig signingConfigs\.debug/);
    expect(gradle).not.toMatch(/storePassword\s+"/);
  });
});
