import { apiRequest } from "./api";

export type CallResponse = {
  callId: number;
  listenerName?: string;
  status: "active" | "ended";
  elapsedSeconds?: number;
  billedMinutes?: number;
  balancePaise: number;
  balanceRupees: number;
  reason?: string;
};

export async function startCall(
  listenerId: number
): Promise<CallResponse> {
  const response = await apiRequest("/calls", "POST", {
    listener_id: listenerId,
  });

  return response.data;
}

export async function sendHeartbeat(
  callId: number
): Promise<CallResponse> {
  const response = await apiRequest(
    `/calls/${callId}/heartbeat`,
    "POST"
  );

  return response.data;
}

export async function endCall(
  callId: number
): Promise<CallResponse> {
  const response = await apiRequest(
    `/calls/${callId}/end`,
    "POST"
  );

  return response.data;
}