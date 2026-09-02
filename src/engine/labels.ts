import type { LabelAnchor, LabelDefaults, LabelStyle, Vec3 } from "../types";

export interface ResolvedLabel {
	visible: boolean;
	anchor: LabelAnchor;
	offset: Vec3;
	scale: number;
	color?: string;
}

/**
 * Resolves the effective label styling for an element by merging its
 * per-element override onto the category's global defaults. Absent fields
 * inherit the default (shown text color is separate — see color override).
 */
export function resolveLabelStyle(
	defaults: LabelDefaults,
	override?: LabelStyle,
): ResolvedLabel {
	return {
		visible: override?.visible ?? defaults.visible,
		anchor: override?.anchor ?? defaults.anchor,
		offset: { ...defaults.offset, ...(override?.offset ?? {}) },
		scale: override?.scale ?? defaults.scale,
		color: override?.color,
	};
}

/**
 * Base anchor offset (world units) for a node label, relative to the node
 * center. `nodeHalfExtent` is the node's visual radius used to keep labels
 * clear of the geometry.
 */
export function nodeAnchorOffset(
	anchor: LabelAnchor,
	nodeHalfExtent: number,
): Vec3 {
	const d = nodeHalfExtent;
	switch (anchor) {
		case "above":
			return { x: 0, y: d || 0, z: 0 };
		case "below":
			return { x: 0, y: -d || 0, z: 0 };
		case "left":
			return { x: -d || 0, y: 0, z: 0 };
		case "right":
			return { x: d || 0, y: 0, z: 0 };
		case "center":
			return { x: 0, y: 0, z: 0 };
	}
}

export const EDGE_ANCHOR_DISTANCE = 1.15;

/**
 * Base anchor offset for an edge label relative to the edge midpoint, in the
 * edge's own frame. `dir` is the unit source→target direction; `perp` is the
 * in-plane perpendicular (counter-clockwise). Anchors are relative to the
 * edge's direction: left/right run along it, above/below across it.
 */
export function edgeAnchorOffset(
	anchor: LabelAnchor,
	dir: Vec3,
	perp: Vec3,
): Vec3 {
	const d = EDGE_ANCHOR_DISTANCE;
	switch (anchor) {
		case "center":
			return { x: 0, y: 0, z: 0 };
		case "above":
			return { x: perp.x * d || 0, y: perp.y * d || 0, z: perp.z * d || 0 };
		case "below":
			return { x: -perp.x * d || 0, y: -perp.y * d || 0, z: -perp.z * d || 0 };
		case "left":
			return { x: -dir.x * d || 0, y: -dir.y * d || 0, z: -dir.z * d || 0 };
		case "right":
			return { x: dir.x * d || 0, y: dir.y * d || 0, z: dir.z * d || 0 };
	}
}

export function vec3Add(a: Vec3, b: Vec3): Vec3 {
	return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}
