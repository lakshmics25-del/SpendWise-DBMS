import { Link } from "react-router-dom";

function Sidebar() {
  return (
    <div
      style={{
        width: "220px",
        height: "100vh",
        background: "#222",
        color: "white",
        padding: "20px"
      }}
    >
      <h2>💰 SpendWise</h2>

      <p>
        <Link to="/" style={{ color: "white" }}>
          Dashboard
        </Link>
      </p>

      <p>
        <Link to="/transactions" style={{ color: "white" }}>
          Transactions
        </Link>
      </p>

      <p>
        <Link to="/categories" style={{ color: "white" }}>
          Categories
        </Link>
      </p>

      <p>
        <Link to="/budgets" style={{ color: "white" }}>
          Budgets
        </Link>
      </p>

      <p>
        <Link to="/reports" style={{ color: "white" }}>
          Reports
        </Link>
      </p>
    </div>
  );
}

export default Sidebar;

