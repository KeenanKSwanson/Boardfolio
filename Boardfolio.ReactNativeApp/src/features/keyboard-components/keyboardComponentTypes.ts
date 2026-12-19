export type ComponentType =
  | "Other"
  | "Kit"
  | "Case"
  | "Pcb"
  | "Plate"
  | "Switches"
  | "Keycaps"
  | "Stabilizers"
  | "Foam"
  | "Cable";

export type KeyboardBuildComponent = {
  id: string;
  keyboardBuildId: string;
  type: ComponentType;
  keyboardSwitchId: string | null;
  customSwitchId: string | null;
  name: string;
  manufacturer: string | null;
  quantity: number;
  notes: string | null;
};
