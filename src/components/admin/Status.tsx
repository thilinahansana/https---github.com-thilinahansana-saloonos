import type { Status as S } from "@/lib/types";

export const statusText: Record<S, string> = { booked: "Not confirmed", confirmed: "Confirmed", arrived: "In the chair", paid: "Paid", cancelled: "Cancelled", noshow: "No-show" };
export const Status = ({ of }: { of: S }) => <span className={`status ${of}`}>{statusText[of]}</span>;
