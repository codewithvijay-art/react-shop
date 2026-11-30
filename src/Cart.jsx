
function Cart({ cart, removeFromCart, updateQuantity }) {
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div className="cart-page">

      <h1>My Shopping Cart</h1>

      {cart.length === 0 ? (
        <h3>Your cart is empty!</h3>
      ) : (
        <>
          {cart.map((item) => (
            <div className="cart-item" key={item.id}>

              <img src={item.image} alt={item.name} />

              <div className="cart-details">

                <h3>{item.name}</h3>

                <p>Price: ${item.price}</p>

                <p>
                  Subtotal: ${item.price * item.quantity}
                </p>

                {/* Quantity and Remove buttons */}
                <div className="cart-actions">

                  <div className="quantity-control">

                    <button onClick={() => updateQuantity(item.id, -1)}>
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button onClick={() => updateQuantity(item.id, 1)}>
                      +
                    </button>

                  </div>

                  <button
                    className="remove-button"
                    onClick={() => removeFromCart(item.id)}
                  >
                    Remove
                  </button>

                </div>

              </div>
            </div>
          ))}

          <h2>Total: ${total}</h2>
        </>
      )}

    </div>
  );
}

export default Cart;
