const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
export type ApiError = Error & { status?: number };
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) headers.set("Content-Type","application/json");
  if (token) headers.set("Authorization",`Bearer ${token}`);
  const response = await fetch(`${API_URL}${path}`,{...options,headers,cache:"no-store"});
  if (response.status === 204) return undefined as T;
  const body = await response.json().catch(()=>({message:"Unexpected server response."}));
  if (!response.ok) { const e = new Error(Array.isArray(body.message)?body.message.join(", "):body.message??"Request failed.") as ApiError; e.status=response.status; throw e; }
  return body as T;
}
export function signOut(){localStorage.removeItem("accessToken");window.location.href="/login";}
