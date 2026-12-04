function Categories() {
  const categories = [
    "Food",
    "Travel",
    "Shopping",
    "Bills",
    "Entertainment",
    "Healthcare",
    "Education",
  ];

  return (
    <div>
      <h1>Categories</h1>

      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>Category Name</th>
          </tr>
        </thead>

        <tbody>
          {categories.map((category, index) => (
            <tr key={index}>
              <td>{category}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Categories;