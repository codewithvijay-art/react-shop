
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  MapPin,
  Phone,
  User,
  ShoppingBag,
  Plus,
  Minus,
  Trash2
} from "lucide-react";
import "./Checkout.css";

const API_BASE_URL = "https://react-shop-backend-indol.vercel.app/api";

function Cart({ cart, removeFromCart, updateQuantity }) {
  const navigate = useNavigate();
  const location = useLocation();

  const buyNowProduct = location.state?.buyNowProduct;

  const checkoutItems = buyNowProduct
    ? [{ ...buyNowProduct, quantity: 1 }]
    : cart;

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [customerName, setCustomerName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");

  const total = checkoutItems.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  async function handleCheckout(e) {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    if (checkoutItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (
      !customerName.trim() ||
      !phoneNumber.trim() ||
      !deliveryAddress.trim()
    ) {
      setError("Please complete all delivery details.");
      return;
    }

    if (!/^[0-9]{10}$/.test(phoneNumber)) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    if (!window.Razorpay) {
      setError("Razorpay is not loaded. Please refresh the page.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      // STEP 1: CREATE RAZORPAY ORDER

      const response = await fetch(
        `${API_BASE_URL}/create-payment/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({
            items: checkoutItems.map((item) => ({
              product_id: Number(item.id),
              quantity: Number(item.quantity),
            })),
            customer_name: customerName.trim(),
            phone_number: phoneNumber,
            delivery_address: deliveryAddress.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to create payment order.");
      }

      // STEP 2: OPEN RAZORPAY

      const options = {
        key: data.razorpay_key_id,
        amount: data.amount,
        currency: data.currency,
        name: "ReactShop",
        description: "Purchase from ReactShop",
        order_id: data.razorpay_order_id,

        handler: async function (paymentResponse) {
          try {
            // STEP 3: VERIFY PAYMENT

            const verifyResponse = await fetch(
              `${API_BASE_URL}/verify-payment/`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Token ${token}`,
                },
                body: JSON.stringify({
                  razorpay_order_id: paymentResponse.razorpay_order_id,
                  razorpay_payment_id: paymentResponse.razorpay_payment_id,
                  razorpay_signature: paymentResponse.razorpay_signature,
                }),
              }
            );

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok) {
              throw new Error(
                verifyData.error || "Payment verification failed."
              );
            }

            // STEP 4: CLEAR NORMAL CART ONLY

            if (!buyNowProduct) {
              cart.forEach((item) => {
                removeFromCart(item.id);
              });
            }

            setMessage(
              "Payment successful! Your orders have been confirmed."
            );

            setCustomerName("");
            setPhoneNumber("");
            setDeliveryAddress("");

          } catch (err) {
            setError(err.message);
          } finally {
            setLoading(false);
          }
        },

        prefill: {
          name: customerName.trim(),
          contact: phoneNumber,
        },

        theme: {
          color: "#2563eb",
        },

        modal: {
          ondismiss: function () {
            setLoading(false);
            setError("Payment was cancelled. Your cart is still available.");
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (paymentError) {
        setLoading(false);
        setError(
          paymentError.error.description || "Payment failed. Please try again."
        );
      });

      razorpay.open();

    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  function getImageUrl(image) {
    if (!image) {
      return "https://placehold.co/300x300?text=No+Image";
    }

    if (image.startsWith("http://") || image.startsWith("https://")) {
      return image;
    }

    return `${API_BASE_URL.replace("/api", "")}${image.startsWith("/") ? "" : "/"}${image}`;
  }

  return (
    <div className="cart-page">

      <h1>Checkout</h1>
      <p>Review your order and enter your delivery details.</p>

      {message && (
        <div className="checkout-success">
          {message}
          <p>
            <button onClick={() => navigate("/my-orders")}>
              View My Orders
            </button>
          </p>
        </div>
      )}

      {error && <div className="checkout-error">{error}</div>}

      {checkoutItems.length === 0 ? (
        <h3>Your cart is empty!</h3>
      ) : (
        <div className="checkout-layout">

          <div className="checkout-form-section">

            <h2>
              <MapPin size={21} /> Delivery Information
            </h2>

            <form onSubmit={handleCheckout}>

              <label>
                <User size={17} /> Full Name
              </label>

              <input
                type="text"
                placeholder="Enter your full name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
              />

              <label>
                <Phone size={17} /> Mobile Number
              </label>

              <input
                type="tel"
                placeholder="Enter 10-digit mobile number"
                value={phoneNumber}
                onChange={(e) =>
                  setPhoneNumber(
                    e.target.value.replace(/\D/g, "").slice(0, 10)
                  )
                }
                maxLength="10"
                required
              />

              <label>
                <MapPin size={17} /> Delivery Address
              </label>

              <textarea
                placeholder="Enter house number, street, area, city, state and PIN code"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                rows="4"
                required
              />

              <button
                type="submit"
                className="checkout-button"
                disabled={loading}
              >
                {loading ? "Processing Payment..." : "Pay Now"}
              </button>

            </form>

          </div>

          <div className="checkout-summary">

            <h2>
              <ShoppingBag size={21} /> Order Summary
            </h2>

            {checkoutItems.map((item) => (
              <div className="checkout-summary-item" key={item.id}>

                <img
                  src={getImageUrl(item.image)}
                  alt={item.name}
                />

                <div className="checkout-item-details">

                  <h4>{item.name}</h4>

                  <div className="quantity-controls">

                    <button
                      type="button"
                      className="quantity-button"
                      onClick={() => updateQuantity(item.id, -1)}
                      disabled={loading || item.quantity <= 1 || !!buyNowProduct}
                      aria-label={`Decrease ${item.name} quantity`}
                    >
                      <Minus size={16} />
                    </button>

                    <span className="quantity-number">
                      {item.quantity}
                    </span>

                    <button
                      type="button"
                      className="quantity-button"
                      onClick={() => updateQuantity(item.id, 1)}
                      disabled={loading || !!buyNowProduct}
                      aria-label={`Increase ${item.name} quantity`}
                    >
                      <Plus size={16} />
                    </button>

                    {!buyNowProduct && (
                      <button
                        type="button"
                        className="remove-cart-button"
                        onClick={() => removeFromCart(item.id)}
                        disabled={loading}
                      >
                        <Trash2 size={15} />
                        Remove
                      </button>
                    )}

                  </div>

                  <p>
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>

                </div>

              </div>
            ))}

            <h2 className="checkout-total">
              Total: ₹{total.toLocaleString("en-IN")}
            </h2>

          </div>

        </div>
      )}

    </div>
  );
}

export default Cart;
