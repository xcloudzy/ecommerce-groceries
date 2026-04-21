import { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export const ShopContext = createContext();

const ShopContextProvider = (props) => {
  const currency = "₹";
  const delivery_fee = 10;
  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  // cartItems: { [productId]: { [variantId]: quantity } }
  const [cartItems, setCartItems] = useState({});
  const [products, setProducts] = useState([]);
  const [token, setToken] = useState("");
  const [tokenReady, setTokenReady] = useState(false); // true once startup validation is done
  const [deliveryAddress, setDeliveryAddress] = useState(null);
  const navigate = useNavigate();

  // ─── Add to cart — requires variantId ──────────────────────
  const addToCart = async (itemId, variantId, qty = 1) => {
    if (!variantId) {
      toast.error("Please select a size/weight");
      return;
    }

    let cartData = structuredClone(cartItems);
    if (!cartData[itemId]) cartData[itemId] = {};
    cartData[itemId][variantId] = (cartData[itemId][variantId] || 0) + qty;
    setCartItems(cartData);

    if (token) {
      try {
        // Send the final quantity directly instead of looping
        await axios.post(backendUrl + "/api/cart/update", { itemId, variantId, quantity: cartData[itemId][variantId] }, { headers: { token } });
      } catch (error) {
        console.log(error);
        toast.error(error.message);
      }
    }
  };

  // ─── Get total item count ───────────────────────────────────
  const getCartCount = () => {
    let total = 0;
    for (const productId in cartItems) {
      for (const variantId in cartItems[productId]) {
        const qty = cartItems[productId][variantId];
        if (qty > 0) total += qty;
      }
    }
    return total;
  };

  // ─── Update quantity (0 = remove) ──────────────────────────
  const updateQuantity = async (itemId, variantId, quantity) => {
    let cartData = structuredClone(cartItems);
    if (!cartData[itemId]) cartData[itemId] = {};
    if (quantity <= 0) {
      delete cartData[itemId][variantId];
      if (Object.keys(cartData[itemId]).length === 0) delete cartData[itemId];
    } else {
      cartData[itemId][variantId] = quantity;
    }
    setCartItems(cartData);

    if (token) {
      try {
        await axios.post(backendUrl + "/api/cart/update", { itemId, variantId, quantity }, { headers: { token } });
      } catch (error) {
        console.log(error);
        toast.error(error.message);
      }
    }
  };

  // ─── Get cart total — uses variant price ───────────────────
  const getCartAmount = () => {
    let total = 0;
    for (const productId in cartItems) {
      const product = products.find(p => p._id === productId);
      if (!product) continue;
      for (const variantId in cartItems[productId]) {
        const qty = cartItems[productId][variantId];
        if (qty <= 0) continue;
        // Find variant price
        const variant = product.variants?.find(v => v._id?.toString() === variantId || v._id === variantId);
        const price = variant?.price ?? product.price ?? 0;
        total += price * qty;
      }
    }
    return total;
  };

  // ─── Fetch products ─────────────────────────────────────────
  const getProductsData = async () => {
    try {
      const response = await axios.get(backendUrl + "/api/product/list");
      if (response.data.success) {
        setProducts(response.data.products);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  // ─── Fetch backend cart ─────────────────────────────────────
  const getUserCart = async (tok) => {
    try {
      const response = await axios.post(backendUrl + "/api/cart/get", {}, { headers: { token: tok } });
      if (response.data.success) {
        setCartItems(response.data.cartData || {});
      }
    } catch (error) {
      console.log(error);
    }
  };

  // ─── Merge guest cart on login ──────────────────────────────
  const mergeGuestCart = async (newToken, localCart) => {
    if (!localCart || Object.keys(localCart).length === 0) {
      getUserCart(newToken);
      return;
    }
    try {
      const res = await axios.post(backendUrl + "/api/cart/get", {}, { headers: { token: newToken } });
      const backendCart = res.data.success ? (res.data.cartData || {}) : {};

      const merged = structuredClone(backendCart);
      for (const productId in localCart) {
        for (const variantId in localCart[productId]) {
          const qty = localCart[productId][variantId];
          if (qty <= 0) continue;
          if (!merged[productId]) merged[productId] = {};
          merged[productId][variantId] = (merged[productId][variantId] || 0) + qty;
        }
      }

      await axios.post(backendUrl + "/api/cart/sync", { cartData: merged }, { headers: { token: newToken } });
      setCartItems(merged);
    } catch {
      getUserCart(newToken);
    }
  };

  useEffect(() => { getProductsData(); }, []);

  // Validate stored token on startup
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (!storedToken) {
      setTokenReady(true); // no token — ready immediately
      return;
    }
    axios.post(backendUrl + "/api/user/profile", {}, { headers: { token: storedToken } })
      .then(res => {
        if (res.data.success) {
          setToken(storedToken);
          getUserCart(storedToken);
        } else {
          localStorage.removeItem("token");
        }
      })
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setTokenReady(true)); // always mark ready when done
  }, []);

  const value = {
    products,
    currency,
    delivery_fee,
    search, setSearch,
    showSearch, setShowSearch,
    cartItems, setCartItems,
    addToCart,
    getCartCount,
    updateQuantity,
    getCartAmount,
    navigate,
    backendUrl,
    token, setToken,
    tokenReady,
    deliveryAddress, setDeliveryAddress,
    mergeGuestCart,
  };

  return <ShopContext.Provider value={value}>{props.children}</ShopContext.Provider>;
};

export default ShopContextProvider;
