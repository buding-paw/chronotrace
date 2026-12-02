import metaRaw from '@data/meta.json';
import macroRaw from '@data/macro-anchors.json';
import slice01Raw from '@data/slices/five-dynasties-early-song.json';
import type { MacroData, MetaData, SliceData } from '@/schema/history';

export const metaData = metaRaw as MetaData;
export const macroData = macroRaw as MacroData;
export const primarySlice = slice01Raw as SliceData;
export const allSlices: SliceData[] = [primarySlice];
