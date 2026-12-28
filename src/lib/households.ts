import type { User } from "@supabase/supabase-js";
import { supabase } from "./supabase";

export type HouseholdRole = "owner" | "admin" | "member" | "cook";

export type HouseholdSummary = {
  id: string;
  name: string;
  created_by: string;
  created_at: string;
  role: HouseholdRole;
  member_count: number;
};

export type HouseholdInvitation = {
  id: string;
  household_id: string;
  invited_email: string;
  role: Exclude<HouseholdRole, "owner">;
  expires_at: string;
  accepted_at: string | null;
  revoked_at: string | null;
  created_at: string;
};

type HouseholdRow = {
  id: string;
  name: string;
  created_by: string;
  created_at: string;
};

function requireClient() {
  if (!supabase) throw new Error("Connect ThaliNest to Supabase before managing a household.");
  return supabase;
}

function throwIfError(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
}

export async function loadHouseholds(user: User): Promise<HouseholdSummary[]> {
  const client = requireClient();
  const { data: memberships, error: membershipError } = await client
    .from("household_members")
    .select("household_id,role")
    .eq("user_id", user.id);
  throwIfError(membershipError);

  const rows = memberships ?? [];
  if (!rows.length) return [];

  const householdIds = [...new Set(rows.map((row) => row.household_id))];
  const [{ data: households, error: householdError }, { data: members, error: membersError }] = await Promise.all([
    client.from("households").select("id,name,created_by,created_at").in("id", householdIds),
    client.from("household_members").select("household_id").in("household_id", householdIds),
  ]);
  throwIfError(householdError);
  throwIfError(membersError);

  const roleByHousehold = new Map(rows.map((row) => [row.household_id, row.role as HouseholdRole]));
  const memberCounts = new Map<string, number>();
  for (const member of members ?? []) {
    memberCounts.set(member.household_id, (memberCounts.get(member.household_id) ?? 0) + 1);
  }

  return ((households ?? []) as HouseholdRow[]).map((household) => ({
    ...household,
    role: roleByHousehold.get(household.id) ?? "member",
    member_count: memberCounts.get(household.id) ?? 0,
  }));
}

export async function createHousehold(name: string): Promise<string> {
  const client = requireClient();
  const { data, error } = await client.rpc("create_household", { p_name: name.trim() });
  throwIfError(error);
  if (!data) throw new Error("The household could not be created.");
  return data;
}

export async function loadHouseholdInvitations(householdId: string): Promise<HouseholdInvitation[]> {
  const client = requireClient();
  const { data, error } = await client
    .from("household_invitations")
    .select("id,household_id,invited_email,role,expires_at,accepted_at,revoked_at,created_at")
    .eq("household_id", householdId)
    .order("created_at", { ascending: false });
  throwIfError(error);
  return (data ?? []) as HouseholdInvitation[];
}

export async function createHouseholdInvitation(
  householdId: string,
  email: string,
  role: Exclude<HouseholdRole, "owner">,
): Promise<string> {
  const client = requireClient();
  // The secret is short-lived, high entropy and never persisted in plaintext.
  const tokenBytes = new Uint8Array(32);
  crypto.getRandomValues(tokenBytes);
  const token = Array.from(tokenBytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  const tokenHash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const { data, error } = await client.rpc("create_household_invitation", {
    p_household_id: householdId,
    p_invited_email: email.trim().toLowerCase(),
    p_role: role,
    p_token_hash: tokenHash,
    p_expires_at: expiresAt,
  });
  throwIfError(error);
  if (!data) throw new Error("The invitation could not be created.");

  // This is an internal invitation URI only. Do not send it by email from the
  // public client; delivery belongs in an authenticated, secret-backed Edge Function.
  const inviteUrl = new URL(window.location.href);
  inviteUrl.searchParams.set("household_invite", token);
  return inviteUrl.toString();
}

export async function acceptHouseholdInvitation(token: string): Promise<string> {
  const client = requireClient();
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  const tokenHash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  const { data, error } = await client.rpc("accept_household_invitation", { p_token_hash: tokenHash });
  throwIfError(error);
  if (!data) throw new Error("The invitation could not be accepted.");
  return data;
}
