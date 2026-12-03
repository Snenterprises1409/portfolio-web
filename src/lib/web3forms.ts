import { getStoredUtm } from "@/lib/utm";

export const WEB3FORMS_ACCESS_KEY = "4aa5dc05-ccd7-4521-9a35-a73267c85890";

export type Web3FormsResult = {
  ok: boolean;
  message?: string | undefined;
};

export async function submitWeb3Form(
  formElement: HTMLFormElement,
  subject: string,
): Promise<Web3FormsResult> {
  const formData = new FormData(formElement);
  formData.set("access_key", WEB3FORMS_ACCESS_KEY);
  formData.set("subject", subject);
  formData.set("from_name", "S.N Enterprises Website");

  const utm = getStoredUtm();
  for (const [key, value] of Object.entries(utm)) {
    if (value) formData.set(key, value);
  }

  const response = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    body: formData,
  });

  const data = (await response.json().catch(() => null)) as {
    success?: boolean;
    message?: string;
  } | null;

  if (response.ok && data?.success !== false) {
    return { ok: true, message: data?.message };
  }

  return {
    ok: false,
    message: data?.message ?? "Something went wrong. Please try again.",
  };
}
