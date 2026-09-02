import { createStore } from "@tanstack/store";
import type { Vec3 } from "./types";

/**
 * View settings store (ADR-0010, SPEC-0001).
 *
 * Owns the *view* state — 2D/3D mode and camera state — and persists it to
 * `localStorage` under `algo-graph:settings:v1`, independent of the graph
 * payload (`algo-graph:v1`, `src/state.ts`). The scene never persists on its
 * own: it reads the initial view through `setRestoredView` and reports changes
 * back through `onCameraChange` (end of interaction / tween).
 */

export interface Camera2D {
	/** OrbitControls target while in 2D — encodes the pan. */
	target: Vec3;
	/** Orthographic zoom — encodes the 2D zoom. */
	zoom: number;
}

export interface Camera3D {
	position: Vec3;
	target: Vec3;
}

export interface ViewSettings {
	view2D: boolean;
	cam2D: Camera2D;
	cam3D: Camera3D;
}

/** Report from the scene (ADR-0010): only the camera view(s) it actually knows. */
export interface SceneViewReport {
	cam2D?: Camera2D;
	cam3D?: Camera3D;
}

export const DEFAULT_VIEW_SETTINGS: ViewSettings = {
	view2D: false,
	cam2D: { target: { x: 0, y: -1, z: 0 }, zoom: 1 },
	cam3D: { position: { x: 27, y: 19, z: 34 }, target: { x: 0, y: -1, z: 0 } },
};

export const VIEW_SETTINGS_STORAGE_KEY = "algo-graph:settings:v1";
export const LEGACY_VIEW_SETTINGS_STORAGE_KEY = "archigraph:settings:v1";
const SAVE_DEBOUNCE_MS = 150;

/* ------------------------------------------------------------------ */
/* Pure (de)serialization — no DOM access, testable in node            */
/* ------------------------------------------------------------------ */

function isFiniteVec3(v: unknown): v is Vec3 {
	if (!v || typeof v !== "object") return false;
	const o = v as Record<string, unknown>;
	return (
		typeof o.x === "number" &&
		Number.isFinite(o.x) &&
		typeof o.y === "number" &&
		Number.isFinite(o.y) &&
		typeof o.z === "number" &&
		Number.isFinite(o.z)
	);
}

function finiteNum(v: unknown): number | null {
	return typeof v === "number" && Number.isFinite(v) ? v : null;
}

/**
 * Merges an unknown payload onto the defaults (SPEC-0001): partial payloads
 * are allowed, any field of the wrong type falls back to its default, and the
 * result is never `null` — garbage in, full defaults out.
 */
export function sanitizeViewSettings(raw: unknown): ViewSettings {
	const src = (raw && typeof raw === "object" ? raw : {}) as Record<
		string,
		unknown
	>;
	const out: ViewSettings = structuredClone(DEFAULT_VIEW_SETTINGS);
	if (typeof src.view2D === "boolean") out.view2D = src.view2D;
	const c2 = (
		src.cam2D && typeof src.cam2D === "object" ? src.cam2D : {}
	) as Record<string, unknown>;
	if (isFiniteVec3(c2.target)) out.cam2D.target = { ...c2.target };
	const z2 = finiteNum(c2.zoom);
	if (z2 !== null && z2 > 0) out.cam2D.zoom = z2;
	const c3 = (
		src.cam3D && typeof src.cam3D === "object" ? src.cam3D : {}
	) as Record<string, unknown>;
	if (isFiniteVec3(c3.position)) out.cam3D.position = { ...c3.position };
	if (isFiniteVec3(c3.target)) out.cam3D.target = { ...c3.target };
	return out;
}

interface StoredView {
	view: ViewSettings;
	/** True when a payload actually existed (first visit vs. returning user). */
	hadPayload: boolean;
}

function readStoredView(storage?: Pick<Storage, "getItem"> | null): StoredView {
	if (!storage) return { view: sanitizeViewSettings(null), hadPayload: false };
	let raw: string | null = null;
	try {
		raw =
			storage.getItem(VIEW_SETTINGS_STORAGE_KEY) ??
			storage.getItem(LEGACY_VIEW_SETTINGS_STORAGE_KEY);
	} catch {
		return { view: sanitizeViewSettings(null), hadPayload: false };
	}
	if (!raw) return { view: sanitizeViewSettings(null), hadPayload: false };
	try {
		return { view: sanitizeViewSettings(JSON.parse(raw)), hadPayload: true };
	} catch {
		return { view: sanitizeViewSettings(null), hadPayload: true };
	}
}

/** Load persisted view settings; never throws (SPEC-0001 cases 1–4). */
export function loadViewSettings(
	storage?: Pick<Storage, "getItem"> | null,
): ViewSettings {
	return readStoredView(storage).view;
}

/** Persist view settings; returns false (never throws) when storage is unavailable (case 5). */
export function saveViewSettings(
	state: ViewSettings,
	storage?: Pick<Storage, "setItem"> | null,
): boolean {
	if (!storage) return false;
	try {
		storage.setItem(VIEW_SETTINGS_STORAGE_KEY, JSON.stringify(state));
		return true;
	} catch {
		return false;
	}
}

/* ------------------------------------------------------------------ */
/* Store                                                               */
/* ------------------------------------------------------------------ */

const initial = readStoredView(
	typeof window === "undefined" ? null : localStorage,
);

/** True when the user has a saved view — the scene auto-fits only on first visit. */
export const hadStoredView = initial.hadPayload;

type ViewSettingsActions = {
	setView2D: (view2D: boolean) => void;
	applySceneView: (report: SceneViewReport) => void;
};

export const viewSettingsStore = createStore<ViewSettings, ViewSettingsActions>(
	initial.view,
	({ setState }) => ({
		setView2D: (view2D) =>
			setState((s) => (s.view2D === view2D ? s : { ...s, view2D })),
		applySceneView: (report) =>
			setState((s) => ({
				...s,
				cam2D: report.cam2D ? { ...report.cam2D } : s.cam2D,
				cam3D: report.cam3D ? { ...report.cam3D } : s.cam3D,
			})),
	}),
);

/* ------------------------------------------------------------------ */
/* Persistence (debounced; flushed on pagehide)                        */
/* ------------------------------------------------------------------ */

if (typeof window !== "undefined") {
	let saveTimer: number | undefined;
	const flush = () => saveViewSettings(viewSettingsStore.state, localStorage);

	viewSettingsStore.subscribe(() => {
		window.clearTimeout(saveTimer);
		saveTimer = window.setTimeout(flush, SAVE_DEBOUNCE_MS);
	});

	window.addEventListener("pagehide", () => {
		window.clearTimeout(saveTimer);
		flush();
	});
}
