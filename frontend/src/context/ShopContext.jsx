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
  const [cartItems, setCartItems] = useState({});
  const [products, setProducts] = useState([]);
  const [token, setToken] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState(null); // { label, street, city, ... }
  const navigate = useNavigate();

  const addToCart = async (itemId, size) => {
    if (!size) {
      toast.error("Select Product Size");
      return;
    }

    let cartData = structuredClone(cartItems);
    if (cartData[itemId]) {
      if (cartData[itemId][size]) {
        cartData[itemId][size] += 1;
      } else {
        cartData[itemId][size] = 1;
      }
    } else {
      cartData[itemId] = {};
      cartData[itemId][size] = 1;
    }
    setCartItems(cartData);

    if (token) {
      try {
        await axios.post(
          backendUrl + "/api/cart/add",
          { itemId, size },
          { headers: { token } }
        );
      } catch (error) {
        console.log(error);
        toast.error(error.message);
      }
    }
  };

  const getCartCount = () => {
    let totalCount = 0;
    for (const items in cartItems) {
      for (const item in cartItems[items]) {
        try {
          if (cartItems[items][item] > 0) {
            totalCount += cartItems[items][item];
          }
        } catch (error) {}
      }
    }

    return totalCount;
  };

  const updateQuantity = async (itemId, size, quantity) => {
    let cartData = structuredClone(cartItems);
    cartData[itemId][size] = quantity;
    setCartItems(cartData);

    if (token) {
      try {
        await axios.post(
          backendUrl + "/api/cart/update",
          { itemId, size, quantity },
          { headers: { token } }
        );
      } catch (error) {
        console.log(error);
        toast.error(error.message);
      }
    }
  };

  const getCartAmount = () => {
    let totalAmount = 0;
    for (const items in cartItems) {
      let itemInfo = products.find((product) => product._id === items);
      for (const item in cartItems[items]) {
        try {
          if (cartItems[items][item] > 0) {
            totalAmount += itemInfo.price * cartItems[items][item];
          }
        } catch (error) {}
      }
    }
    return totalAmount;
  };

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

  const getUserCart = async (token) => {
    try {
      const response = await axios.post(
        backendUrl + "/api/cart/get",
        {},
        { headers: { token } }
      );
      if (response.data.success) {
        setCartItems(response.data.cartData);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  // Merge local guest cart into backend cart after login
  const mergeGuestCart = async (newToken, localCart) => {
    if (!localCart || Object.keys(localCart).length === 0) {
      getUserCart(newToken);
      return;
    }
    try {
      // Fetch existing backend cart
      const res = await axios.post(backendUrl + "/api/cart/get", {}, { headers: { token: newToken } });
      const backendCart = res.data.success ? (res.data.cartData || {}) : {};

      // Merge: combine quantities, local wins on new items
      const merged = structuredClone(backendCart);
      for (const itemId in localCart) {
        for (const size in localCart[itemId]) {
          const qty = localCart[itemId][size];
          if (qty <= 0) continue;
          if (!merged[itemId]) merged[itemId] = {};
          merged[itemId][size] = (merged[itemId][size] || 0) + qty;
        }
      }

      // Push merged cart to backend
      await axios.post(backendUrl + "/api/cart/sync", { cartData: merged }, { headers: { token: newToken } });
      setCartItems(merged);
    } catch {
      // Fallback: just load backend cart
      getUserCart(newToken);
    }
  };

  useEffect(() => {
    getProductsData();
  }, []);

  // Validate stored token on app startup — clears stale tokens (e.g. after DB switch)
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (!token && storedToken) {
      axios.post(backendUrl + "/api/user/profile", {}, { headers: { token: storedToken } })
        .then(res => {
          if (res.data.success) {
            setToken(storedToken);
            getUserCart(storedToken);
          } else {
            localStorage.removeItem("token");
          }
        })
        .catch(() => {
          localStorage.removeItem("token");
        });
    }
  }, []);

  const value = {
    products,
    currency,
    delivery_fee,
    search,
    setSearch,
    showSearch,
    setShowSearch,
    cartItems,
    addToCart,
    getCartCount,
    updateQuantity,
    getCartAmount,
    navigate,
    backendUrl,
    token,
    setToken,
    setCartItems,
    deliveryAddress,
    setDeliveryAddress,
    mergeGuestCart,
  };

  return (
    <ShopContext.Provider value={value}>{props.children}</ShopContext.Provider>
  );
};

export default ShopContextProvider;
