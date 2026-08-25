import { describe, expect, it } from "vitest";
import {
  DEFAULT_VIEW_SETTINGS,
  VIEW_SETTINGS_STORAGE_KEY,
  loadViewSettings,
  sanitizeViewSettings,
  saveViewSettings,
  viewSettingsStore,
} from "./settingsStore";

/** In-memory Storage double — the spec cases must hold without a real DOM. */
function makeStorage(initial: Record<string, string> = {}, failSet = false) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (failSet) throw new Error("quota");
      map.set(k, v);
    },
  };
}

describe("sanitizeViewSettings (SPEC-0001)", () => {
  it("returns full defaults for null/undefined/non-object (case 2)", () => {
    expect(sanitizeViewSettings(null)).toEqual(DEFAULT_VIEW_SETTINGS);
    expect(sanitizeViewSettings("garbage")).toEqual(DEFAULT_VIEW_SETTINGS);
    expect(sanitizeViewSettings([1, 2])).toEqual(DEFAULT_VIEW_SETTINGS);
  });

  it("merges partial payloads onto defaults (case 3)", () => {
    const out = sanitizeViewSettings({ view2D: true });
    expect(out.view2D).toBe(true);
    expect(out.cam2D).toEqual(DEFAULT_VIEW_SETTINGS.cam2D);
    expect(out.cam3D).toEqual(DEFAULT_VIEW_SETTINGS.cam3D);
  });

  it("drops fields of the wrong type but keeps the valid ones (case 4)", () => {
    const out = sanitizeViewSettings({
      view2D: "yes",
      cam2D: { target: { x: 5, y: "nope", z: 2 }, zoom: -3 },
      cam3D: { position: { x: 1, y: 2, z: 3 }, target: null },
    });
    expect(out.view2D).toBe(false);
    expect(out.cam2D.target).toEqual(DEFAULT_VIEW_SETTINGS.cam2D.target);
    expect(out.cam2D.zoom).toBe(DEFAULT_VIEW_SETTINGS.cam2D.zoom);
    expect(out.cam3D.position).toEqual({ x: 1, y: 2, z: 3 });
    expect(out.cam3D.target).toEqual(DEFAULT_VIEW_SETTINGS.cam3D.target);
  });

  it("does not mutate the defaults", () => {
    sanitizeViewSettings({ view2D: true, cam3D: { position: { x: 9, y: 9, z: 9 } } });
    expect(DEFAULT_VIEW_SETTINGS).toEqual({
      view2D: false,
      cam2D: { target: { x: 0, y: -1, z: 0 }, zoom: 1 },
      cam3D: { position: { x: 27, y: 19, z: 34 }, target: { x: 0, y: -1, z: 0 } },
    });
  });
});

describe("loadViewSettings (SPEC-0001)", () => {
  it("uses defaults when the key is absent (case 1)", () => {
    expect(loadViewSettings(makeStorage())).toEqual(DEFAULT_VIEW_SETTINGS);
  });

  it("uses defaults for corrupt JSON and never throws (case 2)", () => {
    const broken = makeStorage({ [VIEW_SETTINGS_STORAGE_KEY]: "{not json" });
    expect(loadViewSettings(broken)).toEqual(DEFAULT_VIEW_SETTINGS);
  });

  it("round-trips a full payload", () => {
    const payload = {
      view2D: true,
      cam2D: { target: { x: 4, y: -2, z: 0 }, zoom: 1.5 },
      cam3D: { position: { x: 10, y: 20, z: 30 }, target: { x: 1, y: 2, z: 3 } },
    };
    const storage = makeStorage({ [VIEW_SETTINGS_STORAGE_KEY]: JSON.stringify(payload) });
    expect(loadViewSettings(storage)).toEqual(payload);
  });

  it("falls back to defaults when no storage is available (case 5)", () => {
    expect(loadViewSettings(null)).toEqual(DEFAULT_VIEW_SETTINGS);
  });
});

describe("saveViewSettings (SPEC-0001)", () => {
  it("writes the payload under the versioned key", () => {
    const storage = makeStorage();
    expect(saveViewSettings(DEFAULT_VIEW_SETTINGS, storage)).toBe(true);
    expect(storage.getItem(VIEW_SETTINGS_STORAGE_KEY)).toBe(JSON.stringify(DEFAULT_VIEW_SETTINGS));
  });

  it("returns false silently when storage is missing or refuses writes (case 5)", () => {
    expect(saveViewSettings(DEFAULT_VIEW_SETTINGS, null)).toBe(false);
    expect(saveViewSettings(DEFAULT_VIEW_SETTINGS, makeStorage({}, true))).toBe(false);
  });
});

describe("viewSettingsStore (ADR-0010)", () => {
  it("starts in a valid state and setView2D toggles the mode (case 7)", () => {
    const before = viewSettingsStore.state.view2D;
    viewSettingsStore.actions.setView2D(!before);
    expect(viewSettingsStore.state.view2D).toBe(!before);
    viewSettingsStore.actions.setView2D(before);
    expect(viewSettingsStore.state.view2D).toBe(before);
  });

  it("applySceneView updates only the cameras reported, keeping the mode (case 7)", () => {
    const modeBefore = viewSettingsStore.state.view2D;
    viewSettingsStore.actions.applySceneView({
      cam3D: { position: { x: 1, y: 2, z: 3 }, target: { x: 0, y: 0, z: 0 } },
    });
    expect(viewSettingsStore.state.view2D).toBe(modeBefore);
    expect(viewSettingsStore.state.cam3D.position).toEqual({ x: 1, y: 2, z: 3 });
    viewSettingsStore.actions.applySceneView({
      cam2D: { target: { x: 5, y: 6, z: 0 }, zoom: 2 },
    });
    expect(viewSettingsStore.state.cam2D).toEqual({ target: { x: 5, y: 6, z: 0 }, zoom: 2 });
    expect(viewSettingsStore.state.cam3D.position).toEqual({ x: 1, y: 2, z: 3 });
  });

  it("persists a full view through the storage key (case 6, 8)", () => {
    const storage = makeStorage();
    const state = {
      view2D: true,
      cam2D: { target: { x: 7, y: 8, z: 0 }, zoom: 1.25 },
      cam3D: { position: { x: 1, y: 2, z: 3 }, target: { x: 4, y: 5, z: 6 } },
    };
    expect(saveViewSettings(state, storage)).toBe(true);
    expect(loadViewSettings(storage)).toEqual(state);
  });
});
