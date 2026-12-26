
import { useState, useEffect } from "react";
import {
  Search,
  ShoppingCart,
  User,
  LogOut,
  ShieldCheck,
  Package
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

function Navbar({ cartCount }) {
  const [search, setSearch] = useState("");

  const [username, setUsername] = useState(
    localStorage.getItem("username")
  );

  const [isAdmin, setIsAdmin] = useState(
    localStorage.getItem("is_staff") === "true"
  );

  const navigate = useNavigate();

  useEffect(() => {
    function updateUser() {
      setUsername(localStorage.getItem("username"));
      setIsAdmin(localStorage.getItem("is_staff") === "true");
    }

    window.addEventListener("authChanged", updateUser);

    return () => {
      window.removeEventListener("authChanged", updateUser);
    };
  }, []);

  function handleSearch(e) {
    e.preventDefault();

    if (search.trim() !== "") {
      navigate(`/products?search=${encodeURIComponent(search.trim())}`);
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("email");
    localStorage.removeItem("is_staff");

    setUsername(null);
    setIsAdmin(false);

    window.dispatchEvent(new Event("authChanged"));

    navigate("/");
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

        {username ? (
          <>
            {isAdmin && (
              <span className="admin-label">
                <ShieldCheck size={18} />
                Admin
              </span>
            )}

            {!isAdmin && (
              <Link to="/my-orders" className="profile-link">
                <Package size={19} />
                My Orders
              </Link>
            )}

            <Link to="/profile" className="profile-link">
              <User size={20} />
              Welcome, {username}
            </Link>

            <button
              className="logout-btn"
              onClick={handleLogout}
            >
              <LogOut size={18} />
              Logout
            </button>
          </>
        ) : (
          <Link to="/login" className="profile-link">
            <User size={20} />
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
