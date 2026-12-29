import Link from "next/link";
import { profile } from "@/content/profile";

/** Only seen without JavaScript. */
export default function Page() {
  return (
    <main className="lost">
      <h1>{profile.name}</h1>
      <p className="actions">
        <Link className="btn red" href="/en">Enter the shop</Link>
        <Link className="btn" href="/fr" lang="fr">Entrer dans la boutique</Link>
      </p>
    </main>
  );
}
