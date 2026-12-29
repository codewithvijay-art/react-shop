
import { useEffect, useState } from "react";
import {
  useNavigate,
  Link,
  useSearchParams
} from "react-router-dom";

import "./Products.css";

const API_BASE_URL = "https://react-shop-backend-indol.vercel.app/api";

function Products({ addToCart }) {
  const navigate = useNavigate();

  // SEARCH
  const [searchParams] = useSearchParams();

  const searchQuery = (
    searchParams.get("search") || ""
  ).trim();

  const searchTerm = searchQuery.toLowerCase();

  // PRODUCT STATES
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // EDIT PRODUCT STATES
  const [editingProduct, setEditingProduct] = useState(null);

  const [editProduct, setEditProduct] = useState({
    name: "",
    price: "",
    description: "",
    stock: "",
  });

  const [editImage, setEditImage] = useState(null);
  const [saving, setSaving] = useState(false);

  const isAdmin = localStorage.getItem("is_staff") === "true";
  const token = localStorage.getItem("token");

  // IMAGE URL
  function getImageUrl(image) {
    if (!image) {
      return "https://placehold.co/300x300?text=No+Image";
    }

    if (
      image.startsWith("http://") ||
      image.startsWith("https://")
    ) {
      return image;
    }

    return `${API_BASE_URL.replace("/api", "")}${image.startsWith("/") ? "" : "/"}${image}`;
  }

  // LOAD PRODUCTS
  useEffect(() => {
    fetch(`${API_BASE_URL}/products/`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load products");
        }

        return response.json();
      })
      .then((data) => setProducts(data))
      .catch((error) => {
        console.error("Products API Error:", error);
        setError("Unable to load products. Please try again.");
      })
      .finally(() => setLoading(false));
  }, []);

  // SEARCH FILTER
  const filteredProducts = products.filter((product) => {
    const searchableText = `
      ${product.name || ""}
      ${product.description || ""}
    `.toLowerCase();

    return searchableText.includes(searchTerm);
  });

  // OPEN EDIT FORM
  const handleEdit = (product) => {
    setEditingProduct(product.id);

    setEditProduct({
      name: product.name,
      price: product.price,
      description: product.description || "",
      stock: product.stock,
    });

    setEditImage(null);
  };

  // UPDATE PRODUCT
  const updateProduct = async () => {
    if (
      !editProduct.name.trim() ||
      editProduct.price === "" ||
      editProduct.stock === ""
    ) {
      alert("Please enter product name, price and stock.");
      return;
    }

    try {
      setSaving(true);

      const formData = new FormData();

      formData.append("name", editProduct.name);
      formData.append("price", editProduct.price);
      formData.append("description", editProduct.description);
      formData.append("stock", editProduct.stock);

      if (editImage) {
        formData.append("image", editImage);
      }

      const response = await fetch(
        `${API_BASE_URL}/products/${editingProduct}/`,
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
          product.id === editingProduct ? data : product
        )
      );

      setEditingProduct(null);
      setEditImage(null);

      alert("Product updated successfully!");
    } catch (error) {
      console.error("Update error:", error);
      alert("Unable to connect to Django server.");
    } finally {
      setSaving(false);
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
        previousProducts.filter(
          (product) => product.id !== productId
        )
      );

      alert("Product deleted successfully!");
    } catch (error) {
      console.error("Delete error:", error);
      alert("Unable to connect to Django server.");
    }
  };

  // BUY NOW
  const buyNow = (product) => {
    navigate("/cart", {
      state: {
        buyNowProduct: product,
      },
    });
  };

  // LOADING AND ERROR
  if (loading) {
    return <h2>Loading products...</h2>;
  }

  if (error) {
    return <h2>{error}</h2>;
  }

  if (products.length === 0) {
    return <h2>No products available.</h2>;
  }

  return (
    <div className="products-container">

      {/* PAGE HEADING */}
      <h1>
        {searchTerm
          ? `Search Results for "${searchQuery}"`
          : "Explore Our Collection"}
      </h1>

      <p className="subtitle">
        {searchTerm
          ? `Found ${filteredProducts.length} matching product(s).`
          : "Discover the latest smartphones, top brands and great deals."}
      </p>

      {/* ADMIN ADD PRODUCT */}
      {isAdmin && (
        <button
          className="add-product-btn"
          onClick={() => navigate("/admin-dashboard")}
        >
          Add New Product
        </button>
      )}

      {/* EDIT PRODUCT FORM */}
      {editingProduct !== null && (
        <div className="product-edit-form">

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

          <button
            type="button"
            onClick={updateProduct}
            disabled={saving}
          >
            {saving ? "Updating..." : "Update Product"}
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setEditImage(null);
            }}
          >
            Cancel
          </button>

        </div>
      )}

      {/* NO SEARCH RESULTS */}
      {filteredProducts.length === 0 && (
        <div className="no-search-results">
          <h2>No Products Found</h2>

          <p>
            Sorry, we couldn't find "{searchQuery}".
          </p>

          <button
            onClick={() => navigate("/products")}
          >
            View All Products
          </button>
        </div>
      )}

      {/* PRODUCT CARDS */}
      <div className="product-grid">

        {filteredProducts.map((product) => (
          <div className="product-card" key={product.id}>

            <Link
              to={`/products/${product.id}`}
              className="product-link"
            >
              <img
                src={getImageUrl(product.image)}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.src =
                    "https://placehold.co/300x300?text=Image+Not+Found";
                }}
              />

              <h3>{product.name}</h3>
            </Link>

            <h3 className="product-price">
              ₹{Number(product.price).toLocaleString("en-IN")}
            </h3>

            <p className="product-description">
              {product.description}
            </p>

            <p className="stock">
              {product.stock > 0
                ? `✓ In Stock (${product.stock} available)`
                : "✗ Out of Stock"}
            </p>

            {/* ADMIN ACTIONS */}
            {isAdmin && (
              <div className="admin-product-actions">

                <button onClick={() => handleEdit(product)}>
                  Edit Product
                </button>

                <button
                  onClick={() => deleteProduct(product.id)}
                >
                  Delete Product
                </button>

              </div>
            )}

            {/* CUSTOMER ACTIONS */}
            {product.stock > 0 ? (
              <div className="product-action-buttons">

                <button
                  className="buy-now-btn"
                  onClick={() => buyNow(product)}
                >
                  Buy Now
                </button>

                <button
                  className="add-cart-btn"
                  onClick={() => addToCart(product)}
                >
                  Add to Cart
                </button>

              </div>
            ) : (
              <button
                className="out-stock-btn"
                disabled
              >
                Out of Stock
              </button>
            )}

          </div>
        ))}

      </div>
    </div>
  );
}

export default Products;
