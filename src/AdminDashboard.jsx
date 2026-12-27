
import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import "./AdminDashboard.css";
const API_BASE_URL = "https://react-shop-backend-indol.vercel.app/api";

function AdminDashboard() {
  const token = localStorage.getItem("token");
  const isStaff = localStorage.getItem("is_staff") === "true";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [activeSection, setActiveSection] = useState("products");

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");

  const [priceValues, setPriceValues] = useState({});
  const [stockValues, setStockValues] = useState({});

  const [showAddForm, setShowAddForm] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    description: "",
    stock: "",
  });
  const [image, setImage] = useState(null);

  const [showEditForm, setShowEditForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [editProduct, setEditProduct] = useState({
    name: "",
    price: "",
    description: "",
    stock: "",
  });
  const [editImage, setEditImage] = useState(null);

  // LOAD PRODUCTS
  useEffect(() => {
    fetch(`${API_BASE_URL}/products/`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load products.");
        }
        return response.json();
      })
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((error) => {
        setError(error.message);
        setLoading(false);
      });
  }, []);

  // LOAD CUSTOMER ORDERS
  useEffect(() => {
    if (activeSection !== "orders") return;

    setOrdersLoading(true);
    setOrdersError("");

    fetch("${API_BASE_URL}/admin-orders/", {
      headers: {
        Authorization: `Token ${token}`,
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load customer orders.");
        }
        return response.json();
      })
      .then((data) => {
        setOrders(data);
        setOrdersLoading(false);
      })
      .catch((error) => {
        console.error("Orders error:", error);
        setOrdersError(error.message);
        setOrdersLoading(false);
      });
  }, [activeSection, token]);

  // EDIT PRODUCT FORM
  const handleEditClick = (product) => {
    setEditingProductId(product.id);

    setEditProduct({
      name: product.name,
      price: product.price,
      description: product.description || "",
      stock: product.stock,
    });

    setEditImage(null);
    setShowAddForm(false);
    setShowEditForm(true);
  };

  // UPDATE PRODUCT
  const updateProduct = async () => {
    if (
      !editProduct.name ||
      editProduct.price === "" ||
      editProduct.stock === ""
    ) {
      alert("Please enter product name, price and stock.");
      return;
    }

    try {
      const formData = new FormData();

      formData.append("name", editProduct.name);
      formData.append("price", editProduct.price);
      formData.append("description", editProduct.description);
      formData.append("stock", editProduct.stock);

      if (editImage) {
        formData.append("image", editImage);
      }

      const response = await fetch(
        `${API_BASE_URL}/products/${editingProductId}/`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Token ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.log("Update error:", data);
        alert("Product update failed.");
        return;
      }

      setProducts((previousProducts) =>
        previousProducts.map((product) =>
          product.id === editingProductId ? data : product
        )
      );

      setShowEditForm(false);
      setEditingProductId(null);
      setEditImage(null);

      alert("Product updated successfully!");
    } catch (error) {
      console.error("Update error:", error);
      alert("Unable to connect to Django server.");
    }
  };

  // DELETE PRODUCT
  const deleteProduct = async (productId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/products/${productId}/delete/`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        console.log("Delete error:", data);
        alert("Unable to delete product.");
        return;
      }

      setProducts((previousProducts) =>
        previousProducts.filter((product) => product.id !== productId)
      );

      alert("Product deleted successfully!");
    } catch (error) {
      console.error("Delete error:", error);
      alert("Unable to connect to Django server.");
    }
  };

  // ADD PRODUCT
  const addProduct = async () => {
    if (
      !newProduct.name ||
      newProduct.price === "" ||
      newProduct.stock === ""
    ) {
      alert("Please enter product name, price and stock.");
      return;
    }

    try {
      const formData = new FormData();

      formData.append("name", newProduct.name);
      formData.append("price", newProduct.price);
      formData.append("description", newProduct.description);
      formData.append("stock", newProduct.stock);

      if (image) {
        formData.append("image", image);
      }

      const response = await fetch(
        "`${API_BASE_URL}/products/`,",
        {
          method: "POST",
          headers: {
            Authorization: `Token ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.log("Backend error:", data);
        alert("Product could not be added. Check the backend error.");
        return;
      }

      setProducts((previousProducts) => [
        ...previousProducts,
        data,
      ]);

      setNewProduct({
        name: "",
        price: "",
        description: "",
        stock: "",
      });

      setImage(null);
      setShowAddForm(false);

      alert("Product added successfully!");
    } catch (error) {
      console.error("Add product error:", error);
      alert("Unable to connect to Django server.");
    }
  };

  // UPDATE PRODUCT PRICE
  const updatePrice = async (productId) => {
    const newPrice = priceValues[productId];

    if (
      newPrice === "" ||
      newPrice === undefined ||
      !Number.isFinite(Number(newPrice)) ||
      Number(newPrice) <= 0
    ) {
      alert("Please enter a valid price greater than zero.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("price", newPrice);

      const response = await fetch(
        `${API_BASE_URL}/products/${productId}/`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Token ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.log(data);
        alert("Price update failed.");
        return;
      }

      setProducts((previousProducts) =>
        previousProducts.map((product) =>
          product.id === productId ? data : product
        )
      );

      alert("Price updated successfully!");
    } catch (error) {
      console.error(error);
      alert("Unable to connect to Django server.");
    }
  };

  // UPDATE PRODUCT STOCK
  const updateStock = async (productId) => {
    const newStock = stockValues[productId];

    if (
      newStock === "" ||
      newStock === undefined ||
      !Number.isInteger(Number(newStock)) ||
      Number(newStock) < 0
    ) {
      alert("Please enter a valid stock quantity.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("stock", newStock);

      const response = await fetch(
        `${API_BASE_URL}/products/${productId}/`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Token ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.log(data);
        alert("Stock update failed.");
        return;
      }

      setProducts((previousProducts) =>
        previousProducts.map((product) =>
          product.id === productId ? data : product
        )
      );

      alert("Stock updated successfully!");
    } catch (error) {
      console.error(error);
      alert("Unable to connect to Django server.");
    }
  };

  // INVENTORY CALCULATIONS
  const totalProducts = products.length;

  const totalStock = products.reduce(
    (total, product) => total + Number(product.stock),
    0
  );

  const outOfStock = products.filter(
    (product) => Number(product.stock) === 0
  ).length;

  const lowStock = products.filter(
    (product) =>
      Number(product.stock) > 0 &&
      Number(product.stock) <= 5
  ).length;

  // SEARCH PRODUCTS
  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ADMIN ACCESS PROTECTION
  if (!token || !isStaff) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="admin-dashboard">

      <h1>Admin Dashboard</h1>
      <p>Welcome to ReactShop Admin Panel!</p>

      {/* INVENTORY SUMMARY */}
      <div className="admin-inventory-summary">

        <div className="inventory-card">
          <h3>Total Products</h3>
          <h2>{totalProducts}</h2>
        </div>

        <div className="inventory-card">
          <h3>Total Stock</h3>
          <h2>{totalStock}</h2>
        </div>

        <div className="inventory-card">
          <h3>Low Stock</h3>
          <h2>{lowStock}</h2>
        </div>

        <div className="inventory-card">
          <h3>Out of Stock</h3>
          <h2>{outOfStock}</h2>
        </div>

      </div>

      {/* DASHBOARD CARDS */}
      <div className="admin-cards">

        <div
          className="admin-card"
          onClick={() => {
            setActiveSection("products");
            setShowAddForm(false);
            setShowEditForm(false);
          }}
        >
          <h3>Product Management</h3>
          <p>Add, edit and delete products.</p>
        </div>

        <div
          className="admin-card"
          onClick={() => setActiveSection("prices")}
        >
          <h3>Price Management</h3>
          <p>Manage product prices.</p>
        </div>

        <div
          className="admin-card"
          onClick={() => setActiveSection("stock")}
        >
          <h3>Stock Management</h3>
          <p>Update product stock.</p>
        </div>

        <div
          className="admin-card"
          onClick={() => setActiveSection("orders")}
        >
          <h3>Customer Orders</h3>
          <p>View customer orders.</p>
        </div>

      </div>

      {/* PRODUCT MANAGEMENT */}
      {activeSection === "products" && (
        <div className="admin-products">

          {/* EDIT PRODUCT FORM */}
          {showEditForm && (
            <div className="admin-add-form">

              <h2>Edit Product</h2>

              <input
                type="text"
                placeholder="Product Name"
                value={editProduct.name}
                onChange={(e) =>
                  setEditProduct({
                    ...editProduct,
                    name: e.target.value,
                  })
                }
              />

              <input
                type="number"
                placeholder="Price"
                value={editProduct.price}
                onChange={(e) =>
                  setEditProduct({
                    ...editProduct,
                    price: e.target.value,
                  })
                }
              />

              <textarea
                placeholder="Product Description"
                value={editProduct.description}
                onChange={(e) =>
                  setEditProduct({
                    ...editProduct,
                    description: e.target.value,
                  })
                }
              />

              <input
                type="number"
                placeholder="Stock Quantity"
                value={editProduct.stock}
                onChange={(e) =>
                  setEditProduct({
                    ...editProduct,
                    stock: e.target.value,
                  })
                }
              />

              <label>Change Product Image (optional)</label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setEditImage(e.target.files[0])
                }
              />

              <button type="button" onClick={updateProduct}>
                Update Product
              </button>

              <button
                type="button"
                onClick={() => setShowEditForm(false)}
              >
                Cancel
              </button>

            </div>
          )}

          {/* ADD PRODUCT FORM */}
          {showAddForm && (
            <div className="admin-add-form">

              <h2>Add New Product</h2>

              <input
                type="text"
                placeholder="Product Name"
                value={newProduct.name}
                onChange={(e) =>
                  setNewProduct({
                    ...newProduct,
                    name: e.target.value,
                  })
                }
              />

              <input
                type="number"
                placeholder="Price"
                value={newProduct.price}
                onChange={(e) =>
                  setNewProduct({
                    ...newProduct,
                    price: e.target.value,
                  })
                }
              />

              <textarea
                placeholder="Product Description"
                value={newProduct.description}
                onChange={(e) =>
                  setNewProduct({
                    ...newProduct,
                    description: e.target.value,
                  })
                }
              />

              <input
                type="number"
                placeholder="Stock Quantity"
                value={newProduct.stock}
                onChange={(e) =>
                  setNewProduct({
                    ...newProduct,
                    stock: e.target.value,
                  })
                }
              />

              <label>Product Image</label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setImage(e.target.files[0])
                }
              />

              <button type="button" onClick={addProduct}>
                Save Product
              </button>

              <button
                type="button"
                onClick={() => setShowAddForm(false)}
              >
                Cancel
              </button>

            </div>
          )}

          {/* PRODUCTS HEADER */}
          <div className="admin-products-header">

            <h2>All Products</h2>

            <div className="admin-header-actions">

              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="admin-search"
              />

              <button
                className="admin-add-button"
                onClick={() => {
                  setShowEditForm(false);
                  setShowAddForm(true);
                }}
              >
                + Add Product
              </button>

            </div>

          </div>

          {loading && <p>Loading products...</p>}
          {error && <p>{error}</p>}

          {!loading && !error && (
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product Name</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>{product.id}</td>
                    <td>{product.name}</td>
                    <td>₹{product.price}</td>

                    <td>
                      <span
                        className={
                          Number(product.stock) === 0
                            ? "stock-out"
                            : Number(product.stock) <= 5
                            ? "stock-low"
                            : "stock-available"
                        }
                      >
                        {Number(product.stock) === 0
                          ? "Out of Stock"
                          : Number(product.stock) <= 5
                          ? "Low Stock"
                          : "In Stock"}
                      </span>
                    </td>

                    <td>
                      <button
                        className="admin-edit-button"
                        onClick={() => handleEditClick(product)}
                      >
                        Edit
                      </button>

                      <button
                        className="admin-delete-button"
                        onClick={() => deleteProduct(product.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan="5">No products found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

        </div>
      )}

      {/* PRICE MANAGEMENT */}
      {activeSection === "prices" && (
        <div className="admin-products">

          <h2>Price Management</h2>
          <p>Update the selling price of your products.</p>

          {loading && <p>Loading products...</p>}

          {!loading && !error && (
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product Name</th>
                  <th>Current Price</th>
                  <th>New Price</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.id}</td>
                    <td>{product.name}</td>
                    <td>₹{product.price}</td>

                    <td>
                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        placeholder="Enter price"
                        value={priceValues[product.id] ?? ""}
                        onChange={(e) =>
                          setPriceValues({
                            ...priceValues,
                            [product.id]: e.target.value,
                          })
                        }
                      />
                    </td>

                    <td>
                      <button
                        onClick={() => updatePrice(product.id)}
                      >
                        Update Price
                      </button>
                    </td>
                  </tr>
                ))}

                {products.length === 0 && (
                  <tr>
                    <td colSpan="5">No products found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          {error && <p>{error}</p>}

        </div>
      )}

      {/* STOCK MANAGEMENT */}
      {activeSection === "stock" && (
        <div className="admin-products">

          <h2>Stock Management</h2>
          <p>Update the available quantity of your products.</p>

          {loading && <p>Loading products...</p>}

          {!loading && !error && (
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product Name</th>
                  <th>Current Stock</th>
                  <th>New Stock</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.id}</td>
                    <td>{product.name}</td>
                    <td>{product.stock}</td>

                    <td>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        placeholder="Enter quantity"
                        value={stockValues[product.id] ?? ""}
                        onChange={(e) =>
                          setStockValues({
                            ...stockValues,
                            [product.id]: e.target.value,
                          })
                        }
                      />
                    </td>

                    <td>
                      <button
                        onClick={() => updateStock(product.id)}
                      >
                        Update Stock
                      </button>
                    </td>
                  </tr>
                ))}

                {products.length === 0 && (
                  <tr>
                    <td colSpan="5">No products found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          {error && <p>{error}</p>}

        </div>
      )}

      {/* CUSTOMER ORDERS */}
      {activeSection === "orders" && (
        <div className="admin-products">

          <h2>Customer Orders</h2>

          {ordersLoading && <p>Loading customer orders...</p>}

          {ordersError && <p>{ordersError}</p>}

          {!ordersLoading && !ordersError && (
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Total Price</th>
                  <th>Address</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>
                      {order.customer_name || order.customer_username || "Customer"}
                    </td>
                    <td>{order.phone_number || "-"}</td>
                    <td>{order.product_name || "Product"}</td>
                    <td>{order.quantity}</td>
                    <td>₹{order.total_price}</td>
                    <td>{order.delivery_address || "-"}</td>
                    <td>{order.status}</td>
                  </tr>
                ))}

                {orders.length === 0 && (
                  <tr>
                    <td colSpan="8">No customer orders found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

        </div>
      )}

    </div>
  );
}

export default AdminDashboard;
