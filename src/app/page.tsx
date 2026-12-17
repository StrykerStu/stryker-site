import { UnitCard } from "@/components/UnitCard";
import { getUnits } from "@/lib/data";
import { getDealer } from "@/lib/dealers/current";

/** Placeholder home: the real homepage is built after the page types in HANDOFF.md. */
export default async function Home() {
  const dealer = await getDealer();
  const units = await getUnits(dealer);
  return (
    <div className="page-width" style={{ padding: "4rem 1.5rem 6rem" }}>
      <h1>Trailer Inventory</h1>
      <ul className="unit-grid">
        {units.map((u, i) => (
          <li key={u.handle}>
            <UnitCard unit={u} dealer={dealer} priority={i < 3} />
          </li>
        ))}
      </ul>
    </div>
  );
}
