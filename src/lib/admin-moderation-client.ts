import axios from "axios";
import { toast } from "@/components/ui/use-toast";

export type ModerationStatus = "APPROVED" | "REJECTED";

export async function putModerationStatus(
  url: string,
  id: string,
  status: ModerationStatus,
  onSuccess: () => void | Promise<void>,
  labels: { success: string; error?: string }
): Promise<void> {
  try {
    await axios.put(url, { id, status });
    toast({ description: labels.success });
    await onSuccess();
  } catch (err: unknown) {
    const statusCode = axios.isAxiosError(err) ? err.response?.status : undefined;
    const message =
      statusCode === 401
        ? "Admin login required. Open /admin in this browser and sign in again."
        : labels.error || "Action failed. Please try again.";
    toast({ description: message, variant: "destructive" });
  }
}
