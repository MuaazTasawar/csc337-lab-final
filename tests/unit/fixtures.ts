import type { Resource } from "@/lib/types";

export const pi: Resource = {
  id: 4,
  name: "Raspberry Pi 4",
  kind: "raspberry",
  category: "Boards",
  location: "Embedded Lab, drawer 5",
  description: "Single-board computer",
  specs: ["4 GB RAM"],
  totalQuantity: 3,
  availableQuantity: 2,
};
