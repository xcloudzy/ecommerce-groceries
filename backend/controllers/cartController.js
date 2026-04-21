import userModel from '../models/userModel.js';
import productModel from '../models/productModel.js';

// Helper: resolve variant from product (handles both real variants and legacy flat products)
const resolveVariant = (product, variantId) => {
  if (product.variants && product.variants.length > 0) {
    return product.variants.find(v => v._id.toString() === variantId);
  }
  // Legacy flat product — variantId is the size string
  return {
    _id: variantId,
    label: variantId,
    price: product.price || 0,
    stock: product.stock || 0,
    isActive: product.isActive !== false,
  };
};

// Add to cart — accepts variantId (or legacy size string)
const addToCart = async (req, res) => {
  try {
    const { userId, itemId, variantId } = req.body;
    if (!variantId) return res.json({ success: false, message: 'Variant is required' });

    // Validate product + variant exist and are active
    const product = await productModel.findById(itemId);
    if (!product || !product.isActive) return res.json({ success: false, message: 'Product not available' });

    const variant = resolveVariant(product, variantId);
    if (!variant) return res.json({ success: false, message: 'Variant not found' });
    if (!variant.isActive) return res.json({ success: false, message: 'This variant is not available' });

    const available = (variant.stock || 0) - (variant.reservedStock || 0);
    if (available <= 0) return res.json({ success: false, message: 'Out of stock' });

    const userData = await userModel.findById(userId);
    let cartData = userData.cartData || {};

    if (!cartData[itemId]) cartData[itemId] = {};
    cartData[itemId][variantId] = (cartData[itemId][variantId] || 0) + 1;

    await userModel.findByIdAndUpdate(userId, { cartData });
    res.json({ success: true, message: 'Added to cart' });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Update cart quantity
const updateCart = async (req, res) => {
  try {
    const { userId, itemId, variantId, quantity } = req.body;
    const userData = await userModel.findById(userId);
    let cartData = userData.cartData || {};

    if (!cartData[itemId]) cartData[itemId] = {};
    if (quantity <= 0) {
      delete cartData[itemId][variantId];
      if (Object.keys(cartData[itemId]).length === 0) delete cartData[itemId];
    } else {
      cartData[itemId][variantId] = quantity;
    }

    await userModel.findByIdAndUpdate(userId, { cartData });
    res.json({ success: true, message: 'Cart updated' });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Get cart
const getUserCart = async (req, res) => {
  try {
    const { userId } = req.body;
    const userData = await userModel.findById(userId);
    res.json({ success: true, cartData: userData.cartData || {} });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Sync full cart (guest merge on login)
export const syncCart = async (req, res) => {
  try {
    const { userId, cartData } = req.body;
    if (!cartData || typeof cartData !== 'object') return res.json({ success: false, message: 'Invalid cart data' });
    await userModel.findByIdAndUpdate(userId, { cartData });
    res.json({ success: true, message: 'Cart synced' });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export { addToCart, updateCart, getUserCart };
