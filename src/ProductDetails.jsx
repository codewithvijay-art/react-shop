
import { useParams, Link } from "react-router-dom";
import "./ProductDetails.css";
const products = [
  { id: 1, name: "iPhone 15", price: 799, image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600", description: "Powerful smartphone with an excellent camera and beautiful display." },
  { id: 2, name: "Headphones", price: 149, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600", description: "Enjoy your favorite music with high-quality sound." },
  { id: 3, name: "Smart Watch", price: 199, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600", description: "Track your activity and stay connected." },
  { id: 4, name: "Camera", price: 599, image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600", description: "Capture beautiful memories with this digital camera." }
];

function ProductDetails({ addToCart }) {
  const { id } = useParams();
  const product = products.find((item) => item.id === Number(id));

  if (!product) {
    return <h2>Product not found!</h2>;
  }

  return (
    <div className="details-card">
      <img src={product.image} alt={product.name} />

      <div>
        <p className="subtitle">PRODUCT DETAILS</p>
        <h1>{product.name}</h1>
        <h2>${product.price}</h2>
        <p>{product.description}</p>

        <p className="stock">✓ In Stock</p>

        <button onClick={() => addToCart(product)}>
          Add to Cart
        </button>

        <p><Link to="/products">← Back to Products</Link></p>
      </div>
    </div>
  );
}

export default ProductDetails;
