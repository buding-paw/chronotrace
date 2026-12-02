import fs from 'node:fs';
import path from 'node:path';
import {
  MacroDataSchema,
  MetaDataSchema,
  SliceDataSchema,
  validateSliceReferentialIntegrity,
} from '../src/schema/history';

const DATA_DIR = path.resolve(process.cwd(), 'data');

function readJson(filePath: string): unknown {
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function main() {
  let failed = false;

  const metaPath = path.join(DATA_DIR, 'meta.json');
  const metaResult = MetaDataSchema.safeParse(readJson(metaPath));
  if (!metaResult.success) {
    console.error('[FAIL] data/meta.json:', metaResult.error.flatten());
    failed = true;
  } else {
    console.log(`[OK]   data/meta.json (v${metaResult.data.version}, ${metaResult.data.questions.length} questions)`);
  }

  const macroPath = path.join(DATA_DIR, 'macro-anchors.json');
  const macroResult = MacroDataSchema.safeParse(readJson(macroPath));
  if (!macroResult.success) {
    console.error('[FAIL] data/macro-anchors.json:', macroResult.error.flatten());
    failed = true;
  } else {
    console.log(
      `[OK]   data/macro-anchors.json (${macroResult.data.chinaAnchors.length} CN anchors, ${macroResult.data.worldAnchors.length} World anchors)`
    );
  }

  const slicesDir = path.join(DATA_DIR, 'slices');
  const sliceFiles = fs
    .readdirSync(slicesDir)
    .filter((f) => f.endsWith('.json'))
    .sort();

  if (sliceFiles.length === 0) {
    console.error('[FAIL] No slice JSON files found in data/slices/');
    process.exit(1);
  }

  for (const file of sliceFiles) {
    const fullPath = path.join(slicesDir, file);
    const parsed = SliceDataSchema.safeParse(readJson(fullPath));
    if (!parsed.success) {
      console.error(`[FAIL] data/slices/${file}:`, JSON.stringify(parsed.error.issues, null, 2));
      failed = true;
      continue;
    }

    const refErrors = validateSliceReferentialIntegrity(parsed.data);
    if (refErrors.length > 0) {
      console.error(`[FAIL] Referential integrity errors in data/slices/${file}:`);
      for (const err of refErrors) console.error('  -', err);
      failed = true;
      continue;
    }

    console.log(
      `[OK]   data/slices/${file} (${parsed.data.lanes.length} lanes, ${parsed.data.regimes.length} regimes, ${parsed.data.figures.length} figures, ${parsed.data.events.length} events, ${parsed.data.causalEdges.length} edges)`
    );
  }

  if (failed) {
    process.exit(1);
  }
  console.log('\nAll ChronoTrace datasets passed schema & referential integrity checks.');
}

main();
