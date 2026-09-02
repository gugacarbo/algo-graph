import { describe, expect, it } from "vitest";
import type { LabelDefaults, Vec3 } from "../types";
import {
	EDGE_ANCHOR_DISTANCE,
	edgeAnchorOffset,
	nodeAnchorOffset,
	resolveLabelStyle,
	vec3Add,
} from "./labels";

const NODE_DEFAULTS: LabelDefaults = {
	visible: true,
	anchor: "below",
	offset: { x: 0, y: 0, z: 0 },
	scale: 1,
};

describe("resolveLabelStyle", () => {
	it("returns the global defaults when there is no override", () => {
		expect(resolveLabelStyle(NODE_DEFAULTS, undefined)).toEqual({
			visible: true,
			anchor: "below",
			offset: { x: 0, y: 0, z: 0 },
			scale: 1,
			color: undefined,
		});
	});

	it("inherits only the fields the override omits", () => {
		const out = resolveLabelStyle(NODE_DEFAULTS, {
			anchor: "above",
			color: "#ff0000",
		});
		expect(out.anchor).toBe("above");
		expect(out.visible).toBe(true);
		expect(out.offset).toEqual({ x: 0, y: 0, z: 0 });
		expect(out.scale).toBe(1);
		expect(out.color).toBe("#ff0000");
	});

	it("merges the override offset onto the default offset per-axis", () => {
		const out = resolveLabelStyle(
			{ ...NODE_DEFAULTS, offset: { x: 1, y: 2, z: 3 } },
			{ offset: { y: 5, z: 0 } },
		);
		expect(out.offset).toEqual({ x: 1, y: 5, z: 0 });
	});

	it("uses the override values when provided", () => {
		expect(
			resolveLabelStyle(NODE_DEFAULTS, {
				visible: false,
				scale: 2,
				offset: { x: 9, y: 9, z: 9 },
			}),
		).toEqual({
			visible: false,
			anchor: "below",
			offset: { x: 9, y: 9, z: 9 },
			scale: 2,
			color: undefined,
		});
	});
});

describe("nodeAnchorOffset", () => {
	const extent = 2;
	it("places below/above on the y axis", () => {
		expect(nodeAnchorOffset("below", extent)).toEqual({ x: 0, y: -2, z: 0 });
		expect(nodeAnchorOffset("above", extent)).toEqual({ x: 0, y: 2, z: 0 });
	});
	it("places left/right on the x axis", () => {
		expect(nodeAnchorOffset("left", extent)).toEqual({ x: -2, y: 0, z: 0 });
		expect(nodeAnchorOffset("right", extent)).toEqual({ x: 2, y: 0, z: 0 });
	});
	it("center stays at the node center", () => {
		expect(nodeAnchorOffset("center", extent)).toEqual({ x: 0, y: 0, z: 0 });
	});
});

describe("edgeAnchorOffset (relative to edge direction)", () => {
	const dirRight: Vec3 = { x: 1, y: 0, z: 0 };
	const perpUp: Vec3 = { x: 0, y: 1, z: 0 };

	it("center is the midpoint itself", () => {
		expect(edgeAnchorOffset("center", dirRight, perpUp)).toEqual({
			x: 0,
			y: 0,
			z: 0,
		});
	});

	it("above/below go across the edge (along the perpendicular)", () => {
		const d = EDGE_ANCHOR_DISTANCE;
		expect(edgeAnchorOffset("above", dirRight, perpUp)).toEqual({
			x: 0,
			y: d,
			z: 0,
		});
		expect(edgeAnchorOffset("below", dirRight, perpUp)).toEqual({
			x: 0,
			y: -d,
			z: 0,
		});
	});

	it("left/right run along the edge direction", () => {
		const d = EDGE_ANCHOR_DISTANCE;
		expect(edgeAnchorOffset("left", dirRight, perpUp)).toEqual({
			x: -d,
			y: 0,
			z: 0,
		});
		expect(edgeAnchorOffset("right", dirRight, perpUp)).toEqual({
			x: d,
			y: 0,
			z: 0,
		});
	});

	it("flips above/below with the perpendicular (relative semantics)", () => {
		const d = EDGE_ANCHOR_DISTANCE;
		// A left-pointing edge has its perpendicular pointing down.
		expect(
			edgeAnchorOffset("above", { x: -1, y: 0, z: 0 }, { x: 0, y: -1, z: 0 }),
		).toEqual({
			x: 0,
			y: -d,
			z: 0,
		});
	});
});

describe("vec3Add", () => {
	it("adds component-wise", () => {
		expect(vec3Add({ x: 1, y: 2, z: 3 }, { x: 4, y: 5, z: 6 })).toEqual({
			x: 5,
			y: 7,
			z: 9,
		});
	});
});
