// Front desk screen of a made-up bike shop: staff book a repair while the customer waits.
const services = [
  { id: "tune", name: "Basic tune-up", price: 60, days: 1 },
  { id: "full", name: "Full service", price: 120, days: 3 },
  { id: "flat", name: "Flat repair", price: 18, days: 0 },
];

export default function BookRepair({ customer, onBook }) {
  return (
    <div className="mx-auto max-w-md rounded-3xl bg-gradient-to-br from-purple-500 to-blue-500 p-8 shadow-2xl">
      <h1 className="text-center text-3xl font-black text-white">✨ Book a Repair ✨</h1>
      <p className="text-center text-xs text-purple-200">Seamlessly schedule your service</p>
      <form onSubmit={(e) => { e.preventDefault(); onBook(new FormData(e.target)); }}>
        <select name="service" className="mt-4 w-full rounded-full p-2 text-xs">
          <option>Select...</option>
          {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <input name="notes" placeholder="Notes" className="mt-4 w-full rounded p-2 text-xs" />
        <button className="mt-4 w-full rounded-xl bg-white p-2 text-purple-600">Submit</button>
      </form>
    </div>
  );
}
