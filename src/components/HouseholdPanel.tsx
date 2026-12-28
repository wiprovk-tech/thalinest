import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { ChefHat, Copy, Home, Mail, Plus, RefreshCw, Users } from "lucide-react";
import {
  createHousehold,
  createHouseholdInvitation,
  acceptHouseholdInvitation,
  loadHouseholdInvitations,
  loadHouseholds,
  type HouseholdInvitation,
  type HouseholdRole,
  type HouseholdSummary,
} from "../lib/households";

type Props = { user: User };

const roleLabels: Record<HouseholdRole, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
  cook: "Home cook",
};

export default function HouseholdPanel({ user }: Props) {
  const [households, setHouseholds] = useState<HouseholdSummary[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [invitations, setInvitations] = useState<HouseholdInvitation[]>([]);
  const [householdName, setHouseholdName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<Exclude<HouseholdRole, "owner">>("member");
  const [inviteUrl, setInviteUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pendingInviteToken] = useState(() => new URLSearchParams(window.location.search).get("household_invite") ?? "");
  const [accepting, setAccepting] = useState(false);

  const selected = households.find((household) => household.id === selectedId) ?? households[0];
  const canInvite = selected?.role === "owner" || selected?.role === "admin";

  async function refresh() {
    setError("");
    const rows = await loadHouseholds(user);
    setHouseholds(rows);
    setSelectedId((current) => rows.some((row) => row.id === current) ? current : rows[0]?.id ?? "");
    if (!rows.length) setInvitations([]);
  }

  useEffect(() => {
    let active = true;
    setLoading(true);
    loadHouseholds(user).then((rows) => {
      if (!active) return;
      setHouseholds(rows);
      setSelectedId(rows[0]?.id ?? "");
    }).catch((caught: unknown) => {
      if (active) setError(caught instanceof Error ? caught.message : "Unable to load households.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user.id]);

  useEffect(() => {
    if (!selected || !canInvite) { setInvitations([]); return; }
    let active = true;
    loadHouseholdInvitations(selected.id).then((rows) => {
      if (active) setInvitations(rows);
    }).catch((caught: unknown) => {
      if (active) setError(caught instanceof Error ? caught.message : "Unable to load invitations.");
    });
    return () => { active = false; };
  }, [selected?.id, canInvite]);

  async function handleCreateHousehold() {
    if (!householdName.trim()) return;
    setSaving(true); setError(""); setNotice("");
    try {
      await createHousehold(householdName);
      setHouseholdName("");
      await refresh();
      setNotice("Your household is ready.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to create household.");
    } finally { setSaving(false); }
  }

  async function handleInvite() {
    if (!selected || !inviteEmail.trim()) return;
    setSaving(true); setError(""); setNotice(""); setInviteUrl("");
    try {
      const url = await createHouseholdInvitation(selected.id, inviteEmail, inviteRole);
      setInviteUrl(url);
      setInviteEmail("");
      await refreshInvitations(selected.id);
      setNotice("Invitation created. Copy the link and share it with the invited account.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to create invitation.");
    } finally { setSaving(false); }
  }

  async function refreshInvitations(householdId: string) {
    const rows = await loadHouseholdInvitations(householdId);
    setInvitations(rows);
  }

  async function handleAcceptInvite() {
    if (!pendingInviteToken || !/^[a-f0-9]{64}$/.test(pendingInviteToken)) {
      setError("This invitation link is invalid or incomplete.");
      return;
    }
    setAccepting(true); setError(""); setNotice("");
    try {
      await acceptHouseholdInvitation(pendingInviteToken);
      const url = new URL(window.location.href);
      url.searchParams.delete("household_invite");
      window.history.replaceState(window.history.state, document.title, url.toString());
      await refresh();
      setNotice("You have joined the household.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to accept this invitation.");
    } finally { setAccepting(false); }
  }

  async function copyInvite() {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setNotice("Invitation link copied.");
    } catch {
      setError("Clipboard access is unavailable. Select and copy the invitation link.");
    }
  }

  if (loading) return <section className="household-panel"><p>Loading your households…</p></section>;

  return (
    <section className="household-panel" aria-labelledby="household-title">
      <div className="household-panel-heading">
        <div className="household-heading-icon"><Home size={19}/></div>
        <div><span className="eyebrow muted-eyebrow">COOK TOGETHER</span><h2 id="household-title">Your household</h2><p>Bring family members and home cooks into one shared kitchen space.</p></div>
        <button type="button" className="icon-button" onClick={() => void refresh()} aria-label="Refresh households"><RefreshCw size={16}/></button>
      </div>

      {pendingInviteToken && <div className="household-pending-invite"><div><strong>You have a household invitation</strong><span>Sign in with the email address that received this invitation, then accept it here.</span></div><button type="button" className="button button-primary" disabled={accepting || !/^[a-f0-9]{64}$/.test(pendingInviteToken)} onClick={() => void handleAcceptInvite()}>{accepting ? "Accepting…" : "Accept invitation"}</button></div>}
      {error && <p className="form-message form-error" role="alert">{error}</p>}
      {notice && <p className="household-notice" role="status">{notice}</p>}

      {!households.length ? (
        <div className="household-empty">
          <Users size={25}/>
          <strong>No household yet</strong>
          <span>Create a household to start sharing menus and inviting people you cook with.</span>
        </div>
      ) : (
        <div className="household-overview">
          <label className="field-label">Household
            <select value={selected?.id ?? ""} onChange={(event) => setSelectedId(event.target.value)}>
              {households.map((household) => <option key={household.id} value={household.id}>{household.name}</option>)}
            </select>
          </label>
          {selected && <div className="household-stats">
            <span><Users size={15}/>{selected.member_count} members</span>
            <span><ChefHat size={15}/>{roleLabels[selected.role]}</span>
          </div>}
        </div>
      )}

      <div className="household-create-row">
        <label className="field-label">Create another household
          <input value={householdName} onChange={(event) => setHouseholdName(event.target.value)} maxLength={80} placeholder="e.g. Our family kitchen"/>
        </label>
        <button type="button" className="button button-primary" disabled={saving || !householdName.trim()} onClick={() => void handleCreateHousehold()}>
          <Plus size={15}/>{saving ? "Creating…" : "Create"}
        </button>
      </div>

      {selected && canInvite && (
        <div className="household-invite">
          <div className="household-subheading"><Mail size={16}/><strong>Invite a household member</strong></div>
          <div className="household-invite-grid">
            <label className="field-label">Email address<input type="email" value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} placeholder="person@example.com" autoComplete="email"/></label>
            <label className="field-label">Role
              <select value={inviteRole} onChange={(event) => setInviteRole(event.target.value as Exclude<HouseholdRole, "owner">)}>
                <option value="member">Family member</option><option value="cook">Home cook</option><option value="admin">Admin</option>
              </select>
            </label>
            <button type="button" className="button button-primary" disabled={saving || !inviteEmail.trim()} onClick={() => void handleInvite()}><Mail size={15}/>{saving ? "Creating…" : "Create invitation"}</button>
          </div>
          <p className="household-helper">The recipient must sign in with the invited email. Invitation links expire after seven days. Email delivery will be added through a secured Supabase Edge Function.</p>
          {inviteUrl && <div className="household-invite-link"><input readOnly value={inviteUrl} aria-label="Invitation link"/><button className="button button-light" type="button" onClick={() => void copyInvite()}><Copy size={14}/>Copy link</button></div>}
          <div className="household-subheading household-invitation-list-title"><span>Recent invitations</span></div>
          {invitations.length ? <ul className="household-invitation-list">{invitations.map((invitation) => (
            <li key={invitation.id}><span><strong>{invitation.invited_email}</strong><small>{roleLabels[invitation.role]} · Expires {new Date(invitation.expires_at).toLocaleDateString()}</small></span><em>{invitation.accepted_at ? "Accepted" : invitation.revoked_at ? "Revoked" : new Date(invitation.expires_at) < new Date() ? "Expired" : "Pending"}</em></li>
          ))}</ul> : <p className="household-helper">No invitations yet.</p>}
        </div>
      )}

      {selected && !canInvite && <p className="household-helper">You can view this household. Only its owner or an admin can send invitations.</p>}
    </section>
  );
}
