import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2, ShieldAlert, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { buildHead } from "@/lib/seo";

type Lead = {
  id: string;
  created_at: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  company: string | null;
  team_size: string | null;
  workspace_interest: string | null;
  preferred_neighborhood: string | null;
  message: string | null;
  language: string;
  status: string;
  source_path: string | null;
};

type AuthState =
  | { kind: "loading" }
  | { kind: "signed-out" }
  | { kind: "no-access"; email: string }
  | { kind: "signed-in"; email: string; isAdmin: boolean };

function AdminLeadsPage() {
  const [auth, setAuth] = useState<AuthState>({ kind: "loading" });
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState({ status: "all", interest: "all", hood: "all" });

  // Sign-in form (email/password — minimal admin entry point)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      const { data: userRes } = await supabase.auth.getUser();
      if (!active) return;
      const user = userRes.user;
      if (!user) {
        setAuth({ kind: "signed-out" });
        setLeads(null);
        return;
      }
      const { data: rolesData } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      const roles = (rolesData ?? []).map((r) => r.role);
      const isAdmin = roles.includes("admin") || roles.includes("staff");
      if (!isAdmin) {
        setAuth({ kind: "no-access", email: user.email ?? "" });
        setLeads(null);
        return;
      }
      setAuth({ kind: "signed-in", email: user.email ?? "", isAdmin: true });
    };
    void refresh();
    const { data: sub } = supabase.auth.onAuthStateChange(() => { void refresh(); });
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (auth.kind !== "signed-in") return;
    setLoadingLeads(true);
    setError(null);
    supabase
      .from("workspace_leads")
      .select("id,created_at,first_name,last_name,email,phone,company,team_size,workspace_interest,preferred_neighborhood,message,language,status,source_path")
      .order("created_at", { ascending: false })
      .limit(500)
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setLeads((data ?? []) as Lead[]);
        setLoadingLeads(false);
      });
  }, [auth.kind]);

  const filtered = useMemo(() => {
    if (!leads) return [];
    return leads.filter((l) =>
      (filters.status === "all" || l.status === filters.status) &&
      (filters.interest === "all" || (l.workspace_interest ?? "") === filters.interest) &&
      (filters.hood === "all" || (l.preferred_neighborhood ?? "") === filters.hood)
    );
  }, [leads, filters]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSigningIn(true);
    setSignInError(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setSignInError(error.message);
    setSigningIn(false);
  };

  const handleSignOut = async () => { await supabase.auth.signOut(); };

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from("workspace_leads")
      .update({ status: status as "new" | "contacted" | "qualified" | "closed" | "spam" })
      .eq("id", id);
    if (error) { setError(error.message); return; }
    setLeads((cur) => cur?.map((l) => l.id === id ? { ...l, status } : l) ?? null);
  };

  // ---- Render ----

  if (auth.kind === "loading") {
    return <Centered><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></Centered>;
  }

  if (auth.kind === "signed-out") {
    return (
      <Centered>
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="h-4 w-4" /> Admin sign-in
          </div>
          <h1 className="mt-2 text-2xl font-display">Sign in to view leads</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Admin access is required. Contact a CO WORK.CA administrator if you need an account.
          </p>
          <form onSubmit={handleSignIn} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="email" className="mb-1.5 block text-sm">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="password" className="mb-1.5 block text-sm">Password</Label>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            {signInError && <p className="text-sm text-destructive">{signInError}</p>}
            <Button type="submit" disabled={signingIn} className="w-full">
              {signingIn ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Signing in…</> : "Sign in"}
            </Button>
          </form>
          <p className="mt-6 text-xs text-muted-foreground">
            <Link to="/" className="underline">← Back to website</Link>
          </p>
        </div>
      </Centered>
    );
  }

  if (auth.kind === "no-access") {
    return (
      <Centered>
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-destructive" />
          <h1 className="mt-3 text-2xl font-display">Access denied</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Signed in as <strong>{auth.email}</strong>, but this account does not have admin or staff role.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Button variant="outline" onClick={handleSignOut}>Sign out</Button>
            <Button asChild><Link to="/">Back to site</Link></Button>
          </div>
        </div>
      </Centered>
    );
  }

  const statuses = ["all", "new", "contacted", "qualified", "closed", "spam"];
  const interests = ["all", ...Array.from(new Set((leads ?? []).map((l) => l.workspace_interest).filter(Boolean) as string[]))];
  const hoods = ["all", ...Array.from(new Set((leads ?? []).map((l) => l.preferred_neighborhood).filter(Boolean) as string[]))];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="font-display text-xl">CO WORK.CA · Admin</h1>
            <p className="text-xs text-muted-foreground">Workspace leads · {leads?.length ?? 0} total</p>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-muted-foreground">{auth.email}</span>
            <Button variant="outline" size="sm" onClick={handleSignOut}>Sign out</Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="grid sm:grid-cols-3 gap-3">
          <FilterSelect label="Status" value={filters.status} options={statuses}
            onChange={(v) => setFilters((f) => ({ ...f, status: v }))} />
          <FilterSelect label="Workspace interest" value={filters.interest} options={interests}
            onChange={(v) => setFilters((f) => ({ ...f, interest: v }))} />
          <FilterSelect label="Neighborhood" value={filters.hood} options={hoods}
            onChange={(v) => setFilters((f) => ({ ...f, hood: v }))} />
        </div>

        {error && <p className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}

        {loadingLeads ? (
          <Centered><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></Centered>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-12 text-center text-muted-foreground">
            No leads match the current filters.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Email</th>
                  <th className="px-3 py-2">Interest</th>
                  <th className="px-3 py-2">Hood</th>
                  <th className="px-3 py-2">Lang</th>
                  <th className="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((l) => (
                  <tr key={l.id} className="border-t border-border align-top">
                    <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                      {new Date(l.created_at).toLocaleString()}
                    </td>
                    <td className="px-3 py-2">
                      <div className="font-medium">{l.first_name} {l.last_name}</div>
                      {l.company && <div className="text-xs text-muted-foreground">{l.company}</div>}
                    </td>
                    <td className="px-3 py-2">
                      <a className="underline" href={`mailto:${l.email}`}>{l.email}</a>
                      {l.phone && <div className="text-xs text-muted-foreground">{l.phone}</div>}
                    </td>
                    <td className="px-3 py-2">{l.workspace_interest ?? "—"}</td>
                    <td className="px-3 py-2">{l.preferred_neighborhood ?? "—"}</td>
                    <td className="px-3 py-2 uppercase text-xs">{l.language}</td>
                    <td className="px-3 py-2">
                      <Select value={l.status} onValueChange={(v) => updateStatus(l.id, v)}>
                        <SelectTrigger className="h-8 w-[130px]"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {statuses.filter((s) => s !== "all").map((s) =>
                            <SelectItem key={s} value={s}>{s}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}

function FilterSelect({ label, value, options, onChange }: {
  label: string; value: string; options: string[]; onChange: (v: string) => void;
}) {
  return (
    <div>
      <Label className="mb-1.5 block text-sm">{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger><SelectValue /></SelectTrigger>
        <SelectContent>
          {options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      {children}
    </div>
  );
}

export const Route = createFileRoute("/admin/leads")({
  head: () => buildHead({
    lang: "en", selfPath: "/admin/leads", pair: { en: "/admin/leads", fr: "/admin/leads" },
    title: "Admin · Leads · CO WORK.CA",
    description: "Internal admin area for managing workspace leads.",
    noindex: true,
  }),
  component: AdminLeadsPage,
});
