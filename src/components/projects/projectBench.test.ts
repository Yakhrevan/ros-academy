import { describe, expect, it } from 'vitest';
import { projectEvidence } from '../../data/projectEvidence';
import type { EvidenceProject } from '../../data/projectEvidence';
import { runProjectBench } from './projectBench';

describe.each(Object.keys(projectEvidence) as EvidenceProject[])('%s evidence bench',id=>{
  it('passes the documented nominal fixture',()=>{
    const r=runProjectBench(id,'baseline');
    expect(r.nominal).toBe(true);
    expect(r.metric).toBeTruthy();
  });
  it('identifies the injected fault and is deterministic',()=>{
    const r=runProjectBench(id,'fault');
    expect(r.nominal).toBe(false);
    expect(r.metric).not.toBe(runProjectBench(id,'baseline').metric);
    expect(runProjectBench(id,'fault')).toEqual(r);
  });
});
