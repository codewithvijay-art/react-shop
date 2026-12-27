
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import "./ProductDetails.css";

const API_BASE_URL = "https://react-shop-backend-indol.vercel.app/api";

function ProductDetails({ addToCart }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cartMessage, setCartMessage] = useState("");

  function getImageUrl(image) {
    if (!image) {
      return "https://placehold.co/500x500?text=No+Image";
    }

    if (image.startsWith("http://") || image.startsWith("https://")) {
      return image;
    }

    return `${API_BASE_URL.replace("/api", "")}${image.startsWith("/") ? "" : "/"}${image}`;
  }

  useEffect(() => {
    setLoading(true);

    fetch(`${API_BASE_URL}/products/${id}/`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Product not found");
        }
        return response.json();
      })
      .then((data) => {
        setProduct(data);
      })
      .catch((error) => {
        console.error("Product API Error:", error);
        setProduct(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  const buyNow = () => {
    if (!product || Number(product.stock) <= 0) {
      return;
    }

    navigate("/cart", {
      state: {
        buyNowProduct: product,
      },
    });
  };

  const handleAddToCart = () => {
    if (!product || Number(product.stock) <= 0) {
      return;
    }

    if (typeof addToCart !== "function") {
      console.error("addToCart function is not connected.");
      setCartMessage("Unable to add product. Please try again.");
      return;
    }

    addToCart(product);
    setCartMessage(`${product.name} added to your cart!`);
  };

  if (loading) {
    return <h2>Loading product...</h2>;
  }

  if (!product) {
    return <h2>Product not found!</h2>;
  }

  return (
    <div className="details-card">
      <img
        src={getImageUrl(product.image)}
        alt={product.name}
        onError={(e) => {
          e.currentTarget.src =
            "https://placehold.co/500x500?text=Image+Not+Found";
        }}
      />

      <div>
        <p className="subtitle">PRODUCT DETAILS</p>

        <h1>{product.name}</h1>

        <h2>₹{Number(product.price).toLocaleString("en-IN")}</h2>

        <p>{product.description}</p>

        <p className="stock">
          {Number(product.stock) > 0
            ? `✓ In Stock (${product.stock} available)`
            : "✗ Out of Stock"}
        </p>

        {Number(product.stock) > 0 ? (
          <>
            <button className="buy-now-btn" onClick={buyNow}>
              Buy Now
            </button>

            <button className="add-cart-btn" onClick={handleAddToCart}>
              Add to Cart
            </button>

            {cartMessage && (
              <p className="cart-success-message">
                {cartMessage}
              </p>
            )}
          </>
        ) : (
          <button disabled>
            Out of Stock
          </button>
        )}

        <p>
          <Link to="/products">← Back to Products</Link>
        </p>
      </div>
    </div>
  );
}

export default ProductDetails;
