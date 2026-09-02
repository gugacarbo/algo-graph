/* ------------------------------------------------------------------ */
/* Core graph model                                                    */
/* ------------------------------------------------------------------ */

export interface Vec3 {
	x: number;
	y: number;
	z: number;
}

export const NODE_KINDS = [
	"client",
	"gateway",
	"service",
	"database",
	"cache",
	"queue",
] as const;
export type NodeKind = (typeof NODE_KINDS)[number];

export interface GraphNode {
	id: string;
	label: string;
	kind: NodeKind;
	position: Vec3;
	color?: string;
	size?: number;
	labelStyle?: LabelStyle;
	metadata?: Record<string, string>;
}

export interface GraphEdge {
	id: string;

	source: string;
	target: string;

	label?: string;

	directed?: boolean;
	color?: string;

	/**
	 * Logical weight used by algorithms (cost, latency, distance,
	 * priority, hops, money…). Defined by the user, independent of
	 * the geometric 3D distance between the nodes.
	 */
	weight: number;

	/** Visual thickness of the line (px). Purely visual — NOT the weight. */
	width?: number;

	labelStyle?: LabelStyle;
	metadata?: Record<string, string>;
}

export interface Graph {
	nodes: GraphNode[];
	edges: GraphEdge[];
}

export type Selection = { type: "node" | "edge"; id: string } | null;

/* ------------------------------------------------------------------ */
/* Label styling                                                       */
/* ------------------------------------------------------------------ */

export type LabelAnchor = "above" | "below" | "left" | "right" | "center";

/** Per-element override for a label. Absent fields inherit the global default. */
export interface LabelStyle {
	visible?: boolean;
	anchor?: LabelAnchor;
	/** Per-axis override — merges onto the global default offset. */
	offset?: Partial<Vec3>;
	scale?: number;
	/** Text color of the main label line. Undefined = theme default. */
	color?: string;
}

/** Global default styling for a label category (node / edge). */
export interface LabelDefaults {
	visible: boolean;
	anchor: LabelAnchor;
	offset: Vec3;
	scale: number;
}

export interface LabelSettings {
	name: boolean;
	weight: boolean;
	distance: boolean;
	nodeDefaults: LabelDefaults;
	edgeDefaults: LabelDefaults;
}

/** The boolean per-category toggles in `LabelSettings` (content, not styling). */
export type LabelToggleKey = "name" | "weight" | "distance";

export const DEFAULT_NODE_LABEL_DEFAULTS: LabelDefaults = {
	visible: true,
	anchor: "below",
	offset: { x: 0, y: 0, z: 0 },
	scale: 1,
};

export const DEFAULT_EDGE_LABEL_DEFAULTS: LabelDefaults = {
	visible: true,
	anchor: "above",
	offset: { x: 0, y: 0, z: 0 },
	scale: 1,
};

export const DEFAULT_LABEL_SETTINGS: LabelSettings = {
	name: true,
	weight: true,
	distance: false,
	nodeDefaults: DEFAULT_NODE_LABEL_DEFAULTS,
	edgeDefaults: DEFAULT_EDGE_LABEL_DEFAULTS,
};

export interface CameraSettings {
	/** Perspective field of view in degrees (3D mode). */
	fov: number;
	/** 2D mode field of view in degrees — sizes the orthographic frustum. */
	fov2D: number;
	/** OrbitControls damping factor — lower = floatier. */
	damping: number;
	/** Orbit rotation speed multiplier. */
	orbitSpeed: number;
	/** Slowly turn the camera when idle. */
	autoRotate: boolean;
	/** Seconds of idle time before auto-rotation starts. */
	autoRotateDelay: number;
}

export const DEFAULT_CAMERA_SETTINGS: CameraSettings = {
	fov: 50,
	fov2D: 50,
	damping: 0.08,
	orbitSpeed: 1,
	autoRotate: false,
	autoRotateDelay: 2,
};

export type ViewPreset = "top" | "front" | "side" | "iso";

export const VIEW_PRESETS: { id: ViewPreset; label: string }[] = [
	{ id: "top", label: "Top" },
	{ id: "front", label: "Front" },
	{ id: "side", label: "Side" },
	{ id: "iso", label: "Iso" },
];

/* ------------------------------------------------------------------ */
/* Visual vocabulary                                                   */
/* ------------------------------------------------------------------ */

export const KIND_META: Record<NodeKind, { label: string; color: string }> = {
	client: { label: "Client", color: "#5cb4ff" },
	gateway: { label: "Gateway", color: "#ffb224" },
	service: { label: "Service", color: "#45d8d0" },
	database: { label: "Database", color: "#7ee081" },
	cache: { label: "Cache", color: "#ff8a5c" },
	queue: { label: "Queue", color: "#c7d3e0" },
};

export const STATE_COLORS = {
	frontier: "#4ea1ff",
	visiting: "#ffb224",
	visited: "#3ec5ce",
	path: "#ff6b4a",
} as const;

export const DEFAULT_EDGE_COLOR = "#5e7a96";

export function nodeColor(n: GraphNode): string {
	return n.color ?? KIND_META[n.kind]?.color ?? "#5cb4ff";
}

export function edgeColor(e: GraphEdge): string {
	return e.color ?? DEFAULT_EDGE_COLOR;
}

export function nodeRadius(n: GraphNode): number {
	return 1.25 * (n.size ?? 1);
}

let seq = 0;
export function uid(prefix: string): string {
	seq += 1;
	return `${prefix}_${Date.now().toString(36)}${seq.toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
}
