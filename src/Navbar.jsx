
import { useState } from "react";
import { Search, ShoppingCart, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

function Navbar({ cartCount }) {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  function handleSearch(e) {
    e.preventDefault();

    if (search.trim() !== "") {
      navigate(`/products?search=${encodeURIComponent(search.trim())}`);
    }
  }

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        React<span>Shop</span>
      </Link>

      <form className="search-box" onSubmit={handleSearch}>
        <Search size={19} />
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </form>

      <div className="nav-right">
        <Link to="/cart" className="cart-icon">
          <ShoppingCart />
          <span>{cartCount}</span>
        </Link>

        <Link to="/profile" className="profile-link">
          <User size={20} /> Vijay
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
