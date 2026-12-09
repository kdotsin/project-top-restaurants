import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../api.ts";
import AuthContext from "../context/AuthContext.ts";

export default function DeleteAccount() {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  async function handleDelete() {
    if (!window.confirm("Delete your account and all of your lists, restaurants, and notes? This can't be undone.")) {
      return;
    }

    setError("");
    setDeleting(true);
    try {
      await api.delete("/users/me");
      // the old token would still work for a while, so throw it away now
      logout();
      navigate("/register");
    } catch (err) {
      setError(getErrorMessage(err));
      setDeleting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-md border border-ember/50 bg-panel/90 p-6 shadow-[0_0_16px_rgb(255_106_0/0.15)]">
      <h2 className="font-display text-lg font-bold tracking-[0.2em] text-ember uppercase">Danger Zone</h2>
      <p className="muted">Deleting your account removes all of your lists, restaurants, and notes.</p>
      {error && <p className="error-text" role="alert">{error}</p>}
      <button type="button" className="btn-danger self-start" onClick={handleDelete} disabled={deleting}>
        {deleting ? "Deleting..." : "Delete Account"}
      </button>
    </div>
  );
}
