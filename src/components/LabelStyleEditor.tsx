import type { LabelAnchor, Vec3 } from "../types";
import { FieldRow, Range, Select, Switch } from "./ui";

export const LABEL_ANCHOR_OPTIONS: { value: LabelAnchor; label: string }[] = [
	{ value: "center", label: "Center" },
	{ value: "above", label: "Above" },
	{ value: "below", label: "Below" },
	{ value: "left", label: "Left" },
	{ value: "right", label: "Right" },
];

export interface LabelStyleEditorValue {
	visible: boolean;
	anchor: LabelAnchor;
	offset: Partial<Vec3>;
	scale: number;
	color?: string;
}

export interface LabelStyleEditorProps {
	value: LabelStyleEditorValue;
	onChange: (
		patch: Partial<Omit<LabelStyleEditorValue, "offset">> & {
			offset?: Partial<Vec3>;
		},
	) => void;
	/** Show the main-text color override field (per-element only; globals inherit theme). */
	showColor?: boolean;
}

/**
 * Shared editor for a label's visual styling (visibility, anchor, offset,
 * scale, color). Used for both the global defaults and per-element overrides.
 */
export function LabelStyleEditor({
	value,
	onChange,
	showColor = false,
}: LabelStyleEditorProps) {
	const setOffset = (axis: keyof Vec3, v: number) =>
		onChange({ offset: { ...value.offset, [axis]: v } });

	return (
		<div>
			<FieldRow label="Visible">
				<div
					className="flex items-center justify-between rounded-md border px-3 py-2.5"
					style={{ borderColor: "var(--line)" }}
				>
					<span className="text-[12.5px]">Show label</span>
					<Switch
						checked={value.visible}
						onChange={(v) => onChange({ visible: v })}
					/>
				</div>
			</FieldRow>

			<FieldRow label="Anchor">
				<Select
					value={value.anchor}
					onChange={(e) => onChange({ anchor: e.target.value as LabelAnchor })}
				>
					{LABEL_ANCHOR_OPTIONS.map((o) => (
						<option key={o.value} value={o.value}>
							{o.label}
						</option>
					))}
				</Select>
			</FieldRow>

			<FieldRow label="Offset">
				<div className="flex items-center gap-1.5">
					<span
						className="font-mono2 text-[10px]"
						style={{ color: "var(--faint)" }}
					>
						X
					</span>
					<input
						type="number"
						step={0.1}
						className="field field-mono text-[11px]"
						value={Math.round((value.offset.x ?? 0) * 100) / 100}
						onChange={(e) => {
							const v = parseFloat(e.target.value);
							if (!Number.isNaN(v)) setOffset("x", v);
						}}
					/>
					<span
						className="font-mono2 text-[10px]"
						style={{ color: "var(--faint)" }}
					>
						Y
					</span>
					<input
						type="number"
						step={0.1}
						className="field field-mono text-[11px]"
						value={Math.round((value.offset.y ?? 0) * 100) / 100}
						onChange={(e) => {
							const v = parseFloat(e.target.value);
							if (!Number.isNaN(v)) setOffset("y", v);
						}}
					/>
					<span
						className="font-mono2 text-[10px]"
						style={{ color: "var(--faint)" }}
					>
						Z
					</span>
					<input
						type="number"
						step={0.1}
						className="field field-mono text-[11px]"
						value={Math.round((value.offset.z ?? 0) * 100) / 100}
						onChange={(e) => {
							const v = parseFloat(e.target.value);
							if (!Number.isNaN(v)) setOffset("z", v);
						}}
					/>
				</div>
			</FieldRow>

			<FieldRow label="Size" hint={`${value.scale.toFixed(2)}×`}>
				<Range
					min={0.5}
					max={2.5}
					step={0.05}
					value={value.scale}
					onChange={(v) => onChange({ scale: v })}
				/>
			</FieldRow>

			{showColor && (
				<FieldRow
					label="Color"
					hint={value.color ? "overrides theme" : "theme"}
				>
					<div className="flex items-center gap-1.5">
						<input
							type="color"
							className="swatch-input"
							value={value.color ?? "#eaf2fb"}
							onChange={(e) => onChange({ color: e.target.value })}
						/>
						{value.color ? (
							<button
								type="button"
								className="btn text-[11px]"
								onClick={() => onChange({ color: undefined })}
								title="Use theme default color"
							>
								Reset
							</button>
						) : (
							<span className="text-[11px]" style={{ color: "var(--faint)" }}>
								Theme default
							</span>
						)}
					</div>
				</FieldRow>
			)}
		</div>
	);
}
