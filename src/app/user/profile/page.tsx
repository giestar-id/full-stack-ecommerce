"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);
    }
    loadUser();
  }, [supabase]);

  if (loading) return <div>Loading profile...</div>;

  return (
    <div>
      <h2 style={{ fontSize: "1.5rem", fontWeight: 500, marginBottom: "1.5rem" }}>Profile Information</h2>
      
      <div style={{ maxWidth: "32rem" }}>
        <div className="field" style={{ marginBottom: "1rem" }}>
          <label>Email Address</label>
          <input type="email" value={user?.email || ""} disabled style={{ background: "var(--background)", opacity: 0.7 }} />
        </div>
        
        <div className="field" style={{ marginBottom: "1.5rem" }}>
          <label>Full Name</label>
          <input type="text" defaultValue={user?.user_metadata?.full_name || ""} placeholder="Your Name" />
        </div>

        <button className="pill solid">Save Changes</button>
      </div>
    </div>
  );
}
