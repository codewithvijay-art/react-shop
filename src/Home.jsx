
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  return (
    <div>
      <div className="hero">
        <p>WELCOME TO REACTSHOP</p>
        <h1>Find Your Perfect Product</h1>
        <p>Discover amazing products at great prices.</p>
        <Link to="/products" className="primary-btn">
          Shop Now
        </Link>
      </div>

      <h2 className="section-title">Why Shop With Us?</h2>

      <div className="feature-grid">
        <div className="feature-card">
          <h3>🚚 Free Delivery</h3>
          <p>Free shipping on your orders.</p>
        </div>

        <div className="feature-card">
          <h3>⭐ Best Quality</h3>
          <p>Quality products you can trust.</p>
        </div>

        <div className="feature-card">
          <h3>🔒 Secure Payment</h3>
          <p>Your shopping is safe with us.</p>
        </div>
      </div>
    </div>
  );
}

export default Home;
