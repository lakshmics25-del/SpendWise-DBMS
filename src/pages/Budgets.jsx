import { useState } from "react";

function Budgets() {
  const [budget, setBudget] = useState(15000);
  const [newBudget, setNewBudget] = useState("");

  const handleUpdateBudget = () => {
    if (!newBudget) return;

    setBudget(Number(newBudget));
    setNewBudget("");
  };

  return (
    <div>
      <h1>Budget Management</h1>

      <div
        style={{
          padding: "20px",
          border: "1px solid white",
          borderRadius: "10px",
          width: "350px",
          marginTop: "20px",
        }}
      >
        <h2>Current Budget</h2>

        <h3>₹{budget}</h3>

        <input
          type="number"
          placeholder="Enter New Budget"
          value={newBudget}
          onChange={(e) => setNewBudget(e.target.value)}
        />

        <br /><br />

        <button onClick={handleUpdateBudget}>
          Update Budget
        </button>
      </div>
    </div>
  );
}

export default Budgets;