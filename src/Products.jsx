
import { Link } from "react-router-dom";

const products = [
  {
    id: 1,
    name: "iPhone 15",
    price: 799,
    image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500"
  },
  {
    id: 2,
    name: "Headphones",
    price: 149,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"
  },
  {
    id: 3,
    name: "Smart Watch",
    price: 199,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"
  },
  {
    id: 4,
    name: "Camera",
    price: 599,
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500"
  }
];

function Products({ addToCart }) {
  return (
    <div>
      <h1>Our Products</h1>
      <p className="subtitle">Explore our latest collection.</p>

      <div className="product-grid">
        {products.map((product) => (
          <div className="product-card" key={product.id}>
            <Link to={`/products/${product.id}`}>
              <img src={product.image} alt={product.name} />
              <h3>{product.name}</h3>
            </Link>

            <h3>${product.price}</h3>
             <button onClick={() => addToCart(product)}>
             Add to Cart
             </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Products;
