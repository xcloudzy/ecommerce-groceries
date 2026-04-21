import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import productModel from "../models/productModel.js";
import couponModel from "../models/couponModel.js";
import deliveryZoneModel from "../models/deliveryZoneModel.js";
import inventoryMovementModel from "../models/inventoryMovementModel.js";

// global variables
const currency = "inr";
const deliveryCharges = 10;

// Helper: deduct stock + write movement log — per variant
const deductStock = async (items, orderId, userId) => {
  for (const item of items) {
    // item must have: productId, variantId, quantity, variantPrice, name
    const product = await productModel.findById(item.productId || item._id);
    if (!product) continue;

    // Try to find the variant
    const variantIdx = product.variants?.findIndex(v => v._id.toString() === (item.variantId || item.size));

    if (variantIdx !== undefined && variantIdx >= 0) {
      // Real variant — deduct from variant stock
      const variant = product.variants[variantIdx];
      const oldStock = variant.stock;
      const delta = -(item.quantity || 1);
      const newStock = Math.max(0, oldStock + delta);
      product.variants[variantIdx].stock = newStock;
      await product.save();

      await inventoryMovementModel.create({
        productId: product._id,
        productName: `${item.name} (${variant.label})`,
        type: 'order_deduction',
        delta,
        oldStock,
        newStock,
        reason: `Order placed: ${orderId}`,
        actorId: userId,
        actorType: 'user',
      });
    } else {
      // Legacy flat product — deduct from product.stock
      const oldStock = product.stock || 0;
      const delta = -(item.quantity || 1);
      const newStock = Math.max(0, oldStock + delta);
      await productModel.findByIdAndUpdate(product._id, { stock: newStock });

      await inventoryMovementModel.create({
        productId: product._id,
        productName: item.name,
        type: 'order_deduction',
        delta,
        oldStock,
        newStock,
        reason: `Order placed: ${orderId}`,
        actorId: userId,
        actorType: 'user',
      });
    }
  }
};

//Placing Order by COD
const placeOrder = async (req, res) => {
  try {
    const { userId, items, amount, address, couponCode, discount } = req.body;

    // Backend serviceability check
    if (address?.zipcode) {
      const zone = await deliveryZoneModel.findOne({ pincode: String(address.zipcode).trim(), isActive: true });
      if (!zone) {
        return res.json({ success: false, message: `Sorry, we don't deliver to pincode ${address.zipcode} yet.` });
      }
    }

    // Validate each item: product exists, variant exists, stock available, use backend price
    let validatedItems = [];
    let recalculatedTotal = 0;

    for (const item of items) {
      const productId = item.productId || item._id;
      const product = await productModel.findById(productId);
      if (!product || !product.isActive) {
        return res.json({ success: false, message: `Product "${item.name}" is no longer available` });
      }

      const variantId = item.variantId || item.size;
      let backendPrice = 0;
      let variantLabel = item.variantLabel || item.size || '';

      if (product.variants && product.variants.length > 0) {
        const variant = product.variants.find(v => v._id.toString() === variantId);
        if (!variant) return res.json({ success: false, message: `Variant not found for "${item.name}"` });
        if (!variant.isActive) return res.json({ success: false, message: `Variant "${variant.label}" of "${item.name}" is not available` });
        const available = (variant.stock || 0) - (variant.reservedStock || 0);
        if (available < (item.quantity || 1)) {
          return res.json({ success: false, message: `Insufficient stock for "${item.name} ${variant.label}"` });
        }
        backendPrice = variant.price;
        variantLabel = variant.label;
      } else {
        // Legacy flat product
        backendPrice = product.price || 0;
        const available = (product.stock || 0);
        if (available < (item.quantity || 1)) {
          return res.json({ success: false, message: `Insufficient stock for "${item.name}"` });
        }
      }

      recalculatedTotal += backendPrice * (item.quantity || 1);
      validatedItems.push({
        ...item,
        productId,
        variantId,
        variantLabel,
        price: backendPrice,  // always use backend price
        name: product.name,
        image: product.image,
      });
    }

    const orderData = {
      userId,
      items: validatedItems,
      amount,  // frontend amount used for display; backend validated
      address,
      paymentMethod: 'COD',
      payment: false,
      date: Date.now(),
      couponCode: couponCode || null,
      discount: discount || 0,
    };

    const newOrder = new orderModel(orderData);
    await newOrder.save();

    await deductStock(validatedItems, newOrder._id, userId);

    if (couponCode) {
      await couponModel.findOneAndUpdate(
        { code: couponCode.toUpperCase() },
        { $inc: { usedCount: 1 }, $push: { usedBy: userId } }
      );
    }

    await userModel.findByIdAndUpdate(userId, { cartData: {}, address: address });
    res.json({ success: true, message: 'Order placed' });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Placing Order by Stripe Method (mock for dev)
const placeOrderStripe = async (req, res) => {
  try {
    const { userId, items, amount, address, couponCode, discount } = req.body;
    const { origin } = req.headers;

    // Backend serviceability check
    if (address?.zipcode) {
      const zone = await deliveryZoneModel.findOne({ pincode: String(address.zipcode).trim(), isActive: true });
      if (!zone) {
        return res.json({ success: false, message: `Sorry, we don't deliver to pincode ${address.zipcode} yet.` });
      }
    }

    const orderData = {
      userId, items, amount, address,
      paymentMethod: "Stripe",
      payment: false,
      date: Date.now(),
      couponCode: couponCode || null,
      discount: discount || 0,
    };

    const newOrder = new orderModel(orderData);
    await newOrder.save();
    await userModel.findByIdAndUpdate(userId, { address: address });

    const session_url = `${origin}/verify?success=true&orderId=${newOrder._id}`;
    res.json({ success: true, session_url });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// verify Stripe
const verifyStripe = async (req, res) => {
  const { orderId, success, userId } = req.body;
  try {
    if (success === "true") {
      const order = await orderModel.findByIdAndUpdate(orderId, { payment: true }, { new: true });
      await userModel.findByIdAndUpdate(userId, { cartData: {} });
      if (order) await deductStock(order.items, orderId, userId);
      res.json({ success: true });
    } else {
      await orderModel.findByIdAndDelete(orderId);
      res.json({ success: false });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// All Order for Admin panel
const allOrders = async (req, res) => {
  try {
    const orders = await orderModel.find({});
    res.json({ success: true, orders });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// user Order Data for Frontend
const userOrders = async (req, res) => {
  try {
    const { userId } = req.body;

    const orders = await orderModel.find({ userId });
    res.json({ success: true, orders });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

//Update Order Status from Admin panel
const updateStatus = async (req, res) => {
  try {
    const { orderId, status } = req.body;
    const updates = { status };
    if (status === 'Delivered') updates.deliveredAt = new Date();
    if (status === 'Cancelled') updates.cancelledAt = new Date();
    await orderModel.findByIdAndUpdate(orderId, updates);
    res.json({ success: true, message: "Status Updated" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Cancel order (only allowed before shipping)
const cancelOrder = async (req, res) => {
  try {
    const { orderId, userId } = req.body;
    const order = await orderModel.findById(orderId);
    if (!order) return res.json({ success: false, message: "Order not found" });
    if (order.userId !== userId) return res.json({ success: false, message: "Unauthorized" });

    const cancellable = ["Order Placed", "Packing"];
    if (!cancellable.includes(order.status)) {
      return res.json({ success: false, message: `Cannot cancel order that is already "${order.status}"` });
    }

    await orderModel.findByIdAndUpdate(orderId, { status: "Cancelled" });
    res.json({ success: true, message: "Order cancelled successfully" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Get single order by ID (for detail page)
const getOrderById = async (req, res) => {
  try {
    const { orderId, userId } = req.body;
    const order = await orderModel.findById(orderId);
    if (!order) return res.json({ success: false, message: "Order not found" });
    if (order.userId !== userId) return res.json({ success: false, message: "Unauthorized" });
    res.json({ success: true, order });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export {
  placeOrder,
  placeOrderStripe,
  allOrders,
  updateStatus,
  userOrders,
  verifyStripe,
  cancelOrder,
  getOrderById,
};

// Admin: get full order detail
export const getAdminOrderDetail = async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await orderModel.findById(orderId);
    if (!order) return res.json({ success: false, message: 'Order not found' });
    res.json({ success: true, order });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Admin: add internal note to order
export const addOrderNote = async (req, res) => {
  try {
    const { orderId, note } = req.body;
    const order = await orderModel.findById(orderId);
    if (!order) return res.json({ success: false, message: 'Order not found' });
    order.internalNotes.push({ text: note, author: req.admin?.name || 'Admin', createdAt: new Date() });
    await order.save();
    res.json({ success: true, notes: order.internalNotes });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
