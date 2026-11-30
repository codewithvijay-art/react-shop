import { Home, ShoppingBag, ShoppingCart, User, LogIn } from "lucide-react";
import { NavLink } from "react-router-dom";

function Sidebar() {
  return (
    <aside className="sidebar">
      <h3>MENU</h3>

      <NavLink to="/" end>
        <Home size={19} /> Home
      </NavLink>

      <NavLink to="/products">
        <ShoppingBag size={19} /> Products
      </NavLink>

      <NavLink to="/cart">
        <ShoppingCart size={19} /> Cart
      </NavLink>

      <NavLink to="/profile">
        <User size={19} /> Profile
      </NavLink>

      <NavLink to="/login">
        <LogIn size={19} /> Login
      </NavLink>

      <div className="sale-card">
        <h3>Special Offer!</h3>
        <p>Get 20% off on your first order.</p>
      </div>
    </aside>
  );
}

export default Sidebar;