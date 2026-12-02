import { describe, expect, it } from 'vitest';
import { macroData, metaData, primarySlice } from '@/data';
import {
  MacroDataSchema,
  MetaDataSchema,
  SliceDataSchema,
  validateSliceReferentialIntegrity,
} from '@/schema/history';
import {
  findContemporaries,
  getCausalNeighborhood,
  packRegimeIntervals,
  probeYear,
  searchAll,
} from '@/lib/timeline';

describe('ChronoTrace data contracts', () => {
  it('validates meta, macro, and Slice 01 against strict Zod schemas', () => {
    expect(MetaDataSchema.safeParse(metaData).success).toBe(true);
    expect(MacroDataSchema.safeParse(macroData).success).toBe(true);
    expect(SliceDataSchema.safeParse(primarySlice).success).toBe(true);
    expect(validateSliceReferentialIntegrity(primarySlice)).toEqual([]);
  });
});

describe('timeline domain engine', () => {
  it('packs overlapping regimes into non-colliding sub-rows', () => {
    const jiangnan = primarySlice.regimes.filter((r) => r.laneId === 'jiangnan');
    const { packed, rowCount } = packRegimeIntervals(jiangnan, primarySlice);
    expect(rowCount).toBe(2); // Wu/Southern Tang + Wuyue run concurrently
    const byRow = new Map<number, typeof packed>();
    for (const entry of packed) {
      const list = byRow.get(entry.row) ?? [];
      list.push(entry);
      byRow.set(entry.row, list);
    }
    for (const entries of byRow.values()) {
      entries.sort((a, b) => a.displayStart - b.displayStart);
      for (let i = 1; i < entries.length; i++) {
        expect(entries[i].displayStart).toBeGreaterThanOrEqual(entries[i - 1].displayEnd);
      }
    }
  });

  it('probes 965 CE accurately across regimes, figures, and ages', () => {
    const probe = probeYear(primarySlice, 965, true);
    const regimeIds = probe.activeRegimes.map((r) => r.id);
    expect(regimeIds).toContain('northern-song');
    expect(regimeIds).toContain('later-shu');
    expect(regimeIds).toContain('liao');
    expect(regimeIds).toContain('hre-otto');

    const zhao = probe.livingFigures.find((f) => f.figure.id === 'zhao-kuangyin');
    expect(zhao?.age).toBe(38);
    expect(zhao?.inPeak).toBe(true);

    const meng = probe.livingFigures.find((f) => f.figure.id === 'meng-chang');
    expect(meng?.age).toBe(46);
    expect(meng?.inPeak).toBe(true);
  });

  it('computes contemporary overlaps for Zhao Kuangyin', () => {
    const zhao = primarySlice.figures.find((f) => f.id === 'zhao-kuangyin')!;
    const overlaps = findContemporaries(primarySlice, zhao);
    const ids = overlaps.map((o) => o.figure.id);
    expect(ids).toContain('zhao-pu');
    expect(ids).toContain('meng-chang');
    expect(ids).toContain('li-yu');
    expect(ids).toContain('qian-chu');
  });

  it('resolves upstream, downstream, and parallel causal edges', () => {
    const chenqiao = getCausalNeighborhood(primarySlice, 'ev-960-chenqiao');
    expect(chenqiao.upstream.map((u) => u.event.id)).toContain('ev-959-chai-rong-death');
    expect(chenqiao.downstream.map((d) => d.event.id)).toContain('ev-961-cup-of-wine');
    expect(chenqiao.parallels.map((p) => p.event.id)).toContain('ev-962-otto-hre');
  });

  it('supports bilingual search across Chinese and English queries', () => {
    const zhHits = searchAll(primarySlice, macroData, metaData, '孟昶', 'zh');
    expect(zhHits.some((h) => h.id === 'figure:meng-chang')).toBe(true);

    const enHits = searchAll(primarySlice, macroData, metaData, 'Chanyuan', 'en');
    expect(enHits.some((h) => h.id === 'event:ev-1004-chanyuan')).toBe(true);

    const ottoHits = searchAll(primarySlice, macroData, metaData, 'Otto', 'en');
    expect(ottoHits.some((h) => h.id === 'event:ev-962-otto-hre')).toBe(true);
  });
});
