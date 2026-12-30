import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Side by side | SaloonOS" };

/** For sales meetings: the client's phone and the salon desk, live together. */
export default function PresentPage() {
  return (
    <main className="present">
      <section><h1>What the client sees</h1><div className="phone"><iframe src="/" title="Salon website on a phone" /></div></section>
      <section><h1>What the salon sees</h1><div className="screen"><iframe src="/admin" title="Salon desk" /></div></section>
      <Link href="/">Leave side by side view</Link>
    </main>
  );
}
