function Dashboard() {
  const totalExpenses = 10600;
  const totalBudget = 15000;
  const remainingBalance = totalBudget - totalExpenses;

  return (
    <div>
      <h1>Dashboard</h1>

      <div
        style={{
          display: "flex",
          gap: "20px",
          marginTop: "20px",
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            backgroundColor: "#2563eb",
            padding: "20px",
            borderRadius: "10px",
            minWidth: "220px",
          }}
        >
          <h3>Total Expenses</h3>
          <h2>₹{totalExpenses}</h2>
        </div>

        <div
          style={{
            backgroundColor: "#16a34a",
            padding: "20px",
            borderRadius: "10px",
            minWidth: "220px",
          }}
        >
          <h3>Total Budget</h3>
          <h2>₹{totalBudget}</h2>
        </div>

        <div
          style={{
            backgroundColor: "#ea580c",
            padding: "20px",
            borderRadius: "10px",
            minWidth: "220px",
          }}
        >
          <h3>Remaining Balance</h3>
          <h2>₹{remainingBalance}</h2>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;