import { useContext } from "react";
import AuthContext from "../context/AuthContext.ts";
import AccountForm from "../components/AccountForm.tsx";
import DeleteAccount from "../components/DeleteAccount.tsx";

export default function Account() {
  const { user } = useContext(AuthContext);

  // after a refresh the user loads from /me, wait so the form starts with the right values
  if (!user) {
    return <p className="muted">Loading account...</p>;
  }

  return (
    <section className="mx-auto flex max-w-xl flex-col gap-6">
      <h1 className="neon-title text-2xl">Account</h1>
      <AccountForm user={user} />
      <DeleteAccount />
    </section>
  );
}
