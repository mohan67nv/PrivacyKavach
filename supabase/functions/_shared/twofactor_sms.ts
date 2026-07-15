export interface TwoFactorSendResult {
  readonly sessionId: string;
}

export function generateNumericOtp(): string {
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);
  return String(bytes[0] % 1_000_000).padStart(6, "0");
}

export function buildTwoFactorSmsUrl(input: {
  apiKey: string;
  phone: string;
  otp: string;
  template: string;
}): string {
  const { apiKey, phone, otp, template } = input;
  if (!/^\d{12,15}$/.test(phone)) throw new Error("Invalid SMS destination");
  if (!/^\d{6}$/.test(otp)) throw new Error("Invalid OTP format");
  if (!template.trim()) throw new Error("SMS template is required");
  return `https://2factor.in/API/V1/${
    encodeURIComponent(apiKey)
  }/SMS/${phone}/${otp}/${encodeURIComponent(template.trim())}`;
}

export async function sendTwoFactorSms(input: {
  apiKey: string;
  phone: string;
  template: string;
  fetcher?: typeof fetch;
}): Promise<TwoFactorSendResult> {
  const otp = generateNumericOtp();
  const url = buildTwoFactorSmsUrl({ ...input, otp });
  const response = await (input.fetcher ?? fetch)(url, { method: "GET" });
  const payload = await response.json();
  if (
    !response.ok || payload?.Status !== "Success" ||
    typeof payload?.Details !== "string"
  ) {
    throw new Error(
      typeof payload?.Details === "string"
        ? payload.Details
        : "SMS provider rejected the request",
    );
  }
  return { sessionId: payload.Details };
}
