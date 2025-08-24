
import { useState } from "react";

// Conversion constants
const SQFT_PER_GAZ = 9;
const SQFT_PER_MARLA = 272.25;


// Default units
const defaultUnits = {
  sqft: { label: "Sq. Feet", toSqft: 1 },
  gaz: { label: "Gaz", toSqft: 9 },
  marla: { label: "Marla", toSqft: 272.25 },
};

function convert(value, from, to, units) {
  if (from === to) return value;
  // Convert from 'from' to sqft first
  let sqft = value * units[from].toSqft;
  // Then sqft to 'to'
  return sqft / units[to].toSqft;
}


function App() {
  const [units, setUnits] = useState(defaultUnits);
  const [values, setValues] = useState({ sqft: "", gaz: "", marla: "" });
  const [lastEdit, setLastEdit] = useState("sqft");
  const [costPerUnit, setCostPerUnit] = useState("");
  const [costUnit, setCostUnit] = useState("sqft");
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newRate, setNewRate] = useState("");
  const [addError, setAddError] = useState("");

  // Handle input change for area units
  const handleChange = (unit) => (e) => {
    const val = e.target.value;
    if (val === "" || isNaN(val)) {
      const empty = {};
      Object.keys(units).forEach((u) => (empty[u] = ""));
      setValues(empty);
      setLastEdit(unit);
      return;
    }
    const num = parseFloat(val);
    setLastEdit(unit);
    const updated = {};
    Object.keys(units).forEach((u) => {
      updated[u] = u === unit ? val : convert(num, unit, u, units).toFixed(4);
    });
    setValues(updated);
  };

  // Handle cost per unit input
  const handleCostChange = (e) => {
    setCostPerUnit(e.target.value);
  };

  // Calculate total cost
  const getTotalCost = () => {
    const area = parseFloat(values[costUnit]);
    const cost = parseFloat(costPerUnit);
    if (isNaN(area) || isNaN(cost)) return "";
    return (area * cost).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  // Add new denomination
  const handleAddUnit = (e) => {
    e.preventDefault();
    const key = newName.trim().toLowerCase().replace(/\s+/g, "_");
    if (!key || !newRate || isNaN(newRate) || parseFloat(newRate) <= 0) {
      setAddError("Please enter a valid name and conversion rate.");
      return;
    }
    if (units[key]) {
      setAddError("This denomination already exists.");
      return;
    }
    const updatedUnits = {
      ...units,
      [key]: { label: newName.trim(), toSqft: parseFloat(newRate) },
    };
    setUnits(updatedUnits);
    setValues((prev) => ({ ...prev, [key]: "" }));
    setNewName("");
    setNewRate("");
    setShowAdd(false);
    setAddError("");
  };

  return (
    <>
      <h1 className="text-2xl sm:text-4xl font-bold my-5 text-center">thistothat</h1>
      <div className="max-w-xl mx-auto p-6 bg-white/80 rounded-xl shadow-lg mt-8">
        <h2 className="text-xl sm:text-2xl font-bold mb-8 text-center text-gray-800">
          Area Converter
        </h2>
        <div className={`grid grid-cols-1 sm:grid-cols-${Object.keys(units).length} gap-4 mb-8`}>
          {Object.entries(units).map(([unit, { label }]) => (
            <div key={unit} className="flex flex-col">
              <label className="mb-1 font-medium text-gray-700" htmlFor={unit}>{label}</label>
              <input
                id={unit}
                type="number"
                min="0"
                className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-lg text-center bg-gray-800 text-white placeholder-gray-300"
                value={values[unit] ?? ""}
                onChange={handleChange(unit)}
                placeholder={`Enter ${label}`}
              />
            </div>
          ))}
          <button
            className="flex flex-col items-center justify-center border-2 border-dashed border-yellow-400 rounded px-3 py-2 text-yellow-600 hover:bg-yellow-50 transition-colors mt-6"
            onClick={() => setShowAdd(true)}
            aria-label="Add denomination"
          >
            <span className="text-2xl font-bold">+</span>
            <span className="text-xs">Add</span>
          </button>
        </div>
        {showAdd && (
          <form className="flex flex-col sm:flex-row items-center gap-2 mb-6" onSubmit={handleAddUnit}>
            <input
              type="text"
              className="border rounded px-3 py-2 text-lg bg-gray-800 text-white placeholder-gray-300"
              placeholder="Name (e.g. Kanal)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
            />
            <input
              type="number"
              min="0"
              step="any"
              className="border rounded px-3 py-2 text-lg bg-gray-800 text-white placeholder-gray-300"
              placeholder="Sq. Feet per unit"
              value={newRate}
              onChange={(e) => setNewRate(e.target.value)}
              required
            />
            <button
              type="submit"
              className="bg-yellow-400 text-gray-900 font-semibold px-4 py-2 rounded hover:bg-yellow-500 transition-colors"
            >Add</button>
            <button
              type="button"
              className="ml-2 text-gray-500 hover:text-gray-800"
              onClick={() => { setShowAdd(false); setAddError(""); }}
            >Cancel</button>
            {addError && <span className="text-red-500 text-xs ml-2">{addError}</span>}
          </form>
        )}
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
          <span className="font-medium text-gray-700">Cost per</span>
          <select
            className="border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-gray-800 text-white"
            value={costUnit}
            onChange={(e) => setCostUnit(e.target.value)}
          >
            {Object.entries(units).map(([unit, { label }]) => (
              <option key={unit} value={unit} className="bg-gray-800 text-white">{label}</option>
            ))}
          </select>
          <input
            type="number"
            min="0"
            className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-lg text-center w-32 bg-gray-800 text-white placeholder-gray-300"
            value={costPerUnit}
            onChange={handleCostChange}
            placeholder="Cost"
          />
          <span className="font-medium text-gray-700">=</span>
          <span className="text-xl font-semibold text-green-700 min-w-[80px]">{getTotalCost()}</span>
        </div>
        <div className="text-xs text-gray-500 text-center mt-4">
          {Object.entries(units).map(([unit, { label, toSqft }]) =>
            unit !== "sqft" ? (
              <span key={unit}>
                1 {label} = {toSqft} Sq. Feet &nbsp; | &nbsp;
              </span>
            ) : null
          )}
        </div>
      </div>
    </>
  );
}

export default App;
