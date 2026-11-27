import { describe, expect, it } from 'vitest';
import type { PatternScenePreset } from '@content/types';
import { checkScene, describeScene, nodeSize, sceneAt, sceneExtents, signalPoints, waveDelays } from './scene';
import { sampleScene } from './scene.sample';

const clone = (): PatternScenePreset => structuredClone(sampleScene);

describe('pattern scenes', () => {
  it('accepts the sample scene', () => {
    expect(checkScene(sampleScene)).toEqual([]);
  });

  it('hides what a later step adds, and applies steps cumulatively', () => {
    const first = sceneAt(sampleScene, 0);
    expect(first.visible.has('loyalty')).toBe(false);
    expect(first.visible.has('to-loyalty')).toBe(false);
    expect(first.nodes.get('order')?.lines).toEqual(['status: PLACED']);

    const third = sceneAt(sampleScene, 2);
    expect(third.visible.has('loyalty')).toBe(true);
    expect(third.nodes.get('order')?.lines).toEqual(['status: PAID']);

    const last = sceneAt(sampleScene, 4);
    expect(last.visible.has('app')).toBe(false);
    expect(last.nodes.get('order')?.lines).toEqual(['status: READY']);
    // Stepping backward is just computing an earlier step again.
    expect(sceneAt(sampleScene, 1).visible.has('app')).toBe(true);
  });

  it('sizes cards on the grid from their text', () => {
    const size = nodeSize('object', 'order : Order', ['status: PLACED']);
    expect(size.w % 8).toBe(0);
    expect(size.h).toBe(56);
    expect(nodeSize('object', 'x', []).w).toBe(96);
    expect(nodeSize('frame', 'Listeners', [], 30, 33)).toEqual({ w: 240, h: 264 });
  });

  it('runs signals in waves, each wave after the slowest one before it', () => {
    const signals = sampleScene.steps[3]?.signals ?? [];
    const delays = waveDelays(signals);
    expect(delays.slice(0, 3)).toEqual([0, 0, 0]);
    expect(delays[3]).toBeCloseTo(0.75);
  });

  it('routes a signal along the link between two nodes, in either direction', () => {
    const state = sceneAt(sampleScene, 3);
    const out = signalPoints({ path: ['order', 'loyalty'] }, state, sampleScene.links ?? []);
    const back = signalPoints({ path: ['loyalty', 'order'] }, state, sampleScene.links ?? []);
    expect(out.length).toBe(2);
    expect(back).toEqual([...out].reverse());
  });

  it('fits every step, the code band and the badges in its view box', () => {
    const box = sceneExtents(sampleScene);
    // The code band can push the top above zero; any multiple of 8 keeps nodes on the grid lines.
    expect(Math.abs(box.x % 8)).toBe(0);
    expect(Math.abs(box.y % 8)).toBe(0);
    expect(box.w).toBeLessThanOrEqual(880);
  });

  it('describes every node, reference and step', () => {
    const lines = describeScene(sampleScene);
    expect(lines).toContain('Listeners (group)');
    expect(lines).toContain('order : Order refers to kitchen : KitchenScreen');
    expect(lines.filter((l) => l.startsWith('Step '))).toHaveLength(5);
  });

  describe('reports problems', () => {
    it('with unknown ids and repeated ids', () => {
      const scene = clone();
      scene.nodes.push({ id: 'order', label: 'twin', x: 60, y: 2 });
      scene.steps[1]?.signals?.push({ path: ['order', 'ghost'] });
      const problems = checkScene(scene);
      expect(problems).toContain('the id "order" is used twice');
      expect(problems.some((p) => p.includes('unknown node "ghost"'))).toBe(true);
    });

    it('when cards overlap or sit half inside a frame', () => {
      const scene = clone();
      scene.nodes.push({ id: 'stray', label: 'stray : Thing', x: 3, y: 10 });
      scene.nodes.push({ id: 'edge', label: 'edge : Thing', x: 22, y: 30 });
      const problems = checkScene(scene);
      expect(problems).toContain('step 1: "order" and "stray" overlap');
      expect(problems).toContain('step 1: "edge" sits half inside "listeners"');
    });

    it('when a card covers a frame label or a badge covers a card', () => {
      const scene = clone();
      const kitchen = scene.nodes.find((n) => n.id === 'kitchen');
      if (kitchen) kitchen.y = 4;
      const app = scene.nodes.find((n) => n.id === 'app');
      if (app) app.y = 11;
      const problems = checkScene(scene);
      expect(problems).toContain('step 1: "kitchen" covers the label of "listeners"; start it at least 3 units below the top');
      expect(problems.some((p) => p.includes('the badge on "app" covers "kitchen"'))).toBe(true);
    });

    it('when a signal or a link touches a hidden node', () => {
      const scene = clone();
      scene.steps[0]?.signals?.push({ path: ['order', 'loyalty'] });
      scene.steps[0] = { ...(scene.steps[0] as PatternScenePreset['steps'][number]), signals: [{ path: ['order', 'loyalty'] }] };
      const problems = checkScene(scene);
      expect(problems).toContain('step 1: a signal passes "loyalty", which is hidden at that step');
    });

    it('when a fixed width is too narrow, a region has no size, or a step does nothing', () => {
      const scene = clone();
      const order = scene.nodes.find((n) => n.id === 'order');
      if (order) order.w = 8;
      scene.nodes.push({ id: 'box', kind: 'frame', label: 'Box', x: 60, y: 2 });
      scene.steps.push({ caption: 'Nothing happens.' });
      const problems = checkScene(scene);
      expect(problems.some((p) => p.startsWith('node "order" is 8 units wide'))).toBe(true);
      expect(problems).toContain('node "box" is a frame, so it needs w and h');
      expect(problems).toContain('step 6 changes nothing on the panel');
    });
  });
});
