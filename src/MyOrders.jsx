
import { useEffect, useState } from "react";
import { Package, ShoppingBag, IndianRupee } from "lucide-react";
import "./MyOrders.css";

const API_BASE_URL = "https://react-shop-backend-indol.vercel.app/api";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchOrders() {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please login to view your orders.");
        setLoading(false);
        return;
      }

      try {
        const [orderResponse, productResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/my-orders/`, {
            headers: {
              Authorization: `Token ${token}`,
            },
          }),
          fetch(`${API_BASE_URL}/products/`),
        ]);

        if (!orderResponse.ok) {
          throw new Error("Unable to load your orders.");
        }

        if (!productResponse.ok) {
          throw new Error("Unable to load product information.");
        }

        const orderData = await orderResponse.json();
        const productData = await productResponse.json();

        setOrders(orderData);
        setProducts(productData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  function getProduct(productId) {
    return products.find((item) => item.id === productId);
  }

  function getImageUrl(image) {
    if (!image) return "";

    if (image.startsWith("http://") || image.startsWith("https://")) {
      return image;
    }

    return `${API_BASE_URL.replace("/api", "")}${image.startsWith("/") ? "" : "/"}${image}`;
  }

  const totalSpent = orders.reduce(
    (total, order) => total + Number(order.total_price),
    0
  );

  if (loading) {
    return (
      <div className="my-orders-container">
        <div className="orders-loading">
          Loading your orders...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-orders-container">
        <div className="orders-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="my-orders-container">
      <div className="orders-header">
        <h1>My Orders</h1>
        <p>Track your purchases and view your shopping history.</p>
      </div>

      <div className="orders-summary">
        <div className="summary-card">
          <span>
            <Package size={16} /> Total Orders
          </span>
          <strong>{orders.length}</strong>
        </div>

        <div className="summary-card">
          <span>
            <IndianRupee size={16} /> Total Spent
          </span>
          <strong>
            ₹{totalSpent.toLocaleString("en-IN")}
          </strong>
        </div>

        <div className="summary-card">
          <span>
            <ShoppingBag size={16} /> Order Status
          </span>
          <strong>
            {orders.filter(
              (order) => order.status === "Confirmed"
            ).length} Confirmed
          </strong>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="empty-orders">
          <Package size={45} />
          <h3>No orders yet</h3>
          <p>Your purchased products will appear here.</p>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => {
            const product = getProduct(order.product);

            return (
              <div className="order-card" key={order.id}>
                <div className="order-card-header">
                  <h3>Order #{order.id}</h3>

                  <span className="order-status">
                    {order.status}
                  </span>
                </div>

                <div className="order-content">
                  {product?.image && (
                    <img
                      src={getImageUrl(product.image)}
                      alt={product.name}
                      className="order-product-image"
                    />
                  )}

                  <div className="order-product-info">
                    <h4>
                      {product?.name || `Product #${order.product}`}
                    </h4>

                    <div className="order-details">
                      <div className="order-detail">
                        <span>Quantity</span>
                        <strong>{order.quantity}</strong>
                      </div>

                      <div className="order-detail">
                        <span>Total Price</span>
                        <strong className="order-price">
                          ₹{Number(order.total_price).toLocaleString("en-IN")}
                        </strong>
                      </div>

                      <div className="order-detail">
                        <span>Order Date</span>
                        <strong>
                          {new Date(order.created_at).toLocaleDateString("en-IN")}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MyOrders;
