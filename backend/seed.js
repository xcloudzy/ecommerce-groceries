import mongoose from "mongoose";
import productModel from "./models/productModel.js";
import 'dotenv/config';

const groceryProducts = [
    // FRUITS
    { name: "Organic Bananas", description: "Fresh, healthy, and organic bananas directly from the farm.", price: 40, image: ["https://images.unsplash.com/photo-1528825871115-3581a5387919?w=600&h=600&fit=crop"], category: "Fruits", subCategory: "Fresh", sizes: ["1 bunch", "1 kg"], bestseller: true, stock: 150, isActive: true, date: Date.now() },
    { name: "Fresh Red Apples", description: "Crisp and sweet red apples, perfect for snacking or baking.", price: 120, image: ["https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=600&h=600&fit=crop"], category: "Fruits", subCategory: "Fresh", sizes: ["1 kg"], bestseller: true, stock: 80, isActive: true, date: Date.now() },
    { name: "Sweet Mangoes", description: "Juicy Alphonso mangoes, the king of fruits.", price: 180, image: ["https://images.unsplash.com/photo-1553279768-865429fa0078?w=600&h=600&fit=crop"], category: "Fruits", subCategory: "Fresh", sizes: ["500g", "1 kg"], bestseller: true, stock: 60, isActive: true, date: Date.now() },
    { name: "Fresh Strawberries", description: "Hand-picked, sweet and tangy strawberries.", price: 150, image: ["https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=600&h=600&fit=crop"], category: "Fruits", subCategory: "Fresh", sizes: ["250g", "500g"], bestseller: false, stock: 40, isActive: true, date: Date.now() },
    { name: "Green Grapes", description: "Seedless green grapes, perfect for snacking.", price: 90, image: ["https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=600&h=600&fit=crop"], category: "Fruits", subCategory: "Fresh", sizes: ["500g", "1 kg"], bestseller: false, stock: 55, isActive: true, date: Date.now() },
    { name: "Watermelon", description: "Fresh and hydrating watermelon, perfect for summer.", price: 60, image: ["https://images.unsplash.com/photo-1589984662646-e7b2e4962f18?w=600&h=600&fit=crop"], category: "Fruits", subCategory: "Fresh", sizes: ["1 piece", "Half piece"], bestseller: true, stock: 30, isActive: true, date: Date.now() },
    { name: "Kiwi Fruit", description: "Tangy and vitamin C-rich kiwi fruit.", price: 200, image: ["https://images.unsplash.com/photo-1618897996318-5a901fa696ca?w=600&h=600&fit=crop"], category: "Fruits", subCategory: "Fresh", sizes: ["4 pcs", "6 pcs"], bestseller: false, stock: 45, isActive: true, date: Date.now() },

    // VEGETABLES
    { name: "Green Spinach", description: "Rich in iron and perfectly green, ideal for salads or cooking.", price: 30, image: ["https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=600&h=600&fit=crop"], category: "Vegetables", subCategory: "Leafy Greens", sizes: ["1 bunch"], bestseller: false, stock: 100, isActive: true, date: Date.now() },
    { name: "Organic Tomatoes", description: "Juicy organic tomatoes, perfect for cooking or salads.", price: 50, image: ["https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&h=600&fit=crop"], category: "Vegetables", subCategory: "Fresh", sizes: ["500g", "1 kg"], bestseller: false, stock: 120, isActive: true, date: Date.now() },
    { name: "Fresh Broccoli", description: "Nutritious broccoli florets great for stir-fry and steaming.", price: 80, image: ["https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=600&h=600&fit=crop"], category: "Vegetables", subCategory: "Fresh", sizes: ["500g"], bestseller: true, stock: 70, isActive: true, date: Date.now() },
    { name: "Baby Carrots", description: "Sweet and crunchy baby carrots, great for snacking.", price: 45, image: ["https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=600&h=600&fit=crop"], category: "Vegetables", subCategory: "Root Vegetables", sizes: ["500g", "1 kg"], bestseller: false, stock: 90, isActive: true, date: Date.now() },
    { name: "Yellow Bell Pepper", description: "Sweet and crunchy yellow bell peppers.", price: 70, image: ["https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=600&h=600&fit=crop"], category: "Vegetables", subCategory: "Fresh", sizes: ["2 pcs", "4 pcs"], bestseller: false, stock: 50, isActive: true, date: Date.now() },
    { name: "Garlic Bulbs", description: "Flavourful garlic for cooking everyday Indian meals.", price: 35, image: ["https://images.unsplash.com/photo-1615485500834-bc10199bc727?w=600&h=600&fit=crop"], category: "Vegetables", subCategory: "Fresh", sizes: ["100g", "250g"], bestseller: true, stock: 200, isActive: true, date: Date.now() },
    { name: "Sweet Corn", description: "Tender and sweet cobs of corn, great boiled or grilled.", price: 25, image: ["https://images.unsplash.com/photo-1601593768799-76d12b7e37f7?w=600&h=600&fit=crop"], category: "Vegetables", subCategory: "Fresh", sizes: ["2 pcs", "4 pcs"], bestseller: false, stock: 80, isActive: true, date: Date.now() },

    // DAIRY & EGGS
    { name: "Almond Milk", description: "Unsweetened almond milk, a great dairy-free alternative.", price: 220, image: ["https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&h=600&fit=crop"], category: "Dairy & Eggs", subCategory: "Milk", sizes: ["1 L"], bestseller: false, stock: 35, isActive: true, date: Date.now() },
    { name: "Free Range Eggs", description: "Locally sourced free-range chicken eggs.", price: 110, image: ["https://images.unsplash.com/photo-1506976785307-8732e854ad03?w=600&h=600&fit=crop"], category: "Dairy & Eggs", subCategory: "Eggs", sizes: ["6 pcs", "12 pcs"], bestseller: true, stock: 100, isActive: true, date: Date.now() },
    { name: "Greek Yogurt", description: "Thick and creamy Greek yogurt, high in protein.", price: 130, image: ["https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600&h=600&fit=crop"], category: "Dairy & Eggs", subCategory: "Yogurt", sizes: ["200g", "400g"], bestseller: true, stock: 60, isActive: true, date: Date.now() },
    { name: "Cheddar Cheese", description: "Sharp and rich cheddar cheese, perfect for sandwiches.", price: 280, image: ["https://images.unsplash.com/photo-1618164435735-413d3b066c9a?w=600&h=600&fit=crop"], category: "Dairy & Eggs", subCategory: "Cheese", sizes: ["200g"], bestseller: false, stock: 25, isActive: true, date: Date.now() },
    { name: "Fresh Butter", description: "Creamy unsalted butter made from 100% fresh cream.", price: 95, image: ["https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=600&h=600&fit=crop"], category: "Dairy & Eggs", subCategory: "Butter & Cream", sizes: ["100g", "500g"], bestseller: false, stock: 45, isActive: true, date: Date.now() },

    // BAKERY
    { name: "Whole Wheat Bread", description: "Freshly baked whole wheat bread, high in fiber.", price: 55, image: ["https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&h=600&fit=crop"], category: "Bakery", subCategory: "Bread", sizes: ["1 loaf"], bestseller: true, stock: 40, isActive: true, date: Date.now() },
    { name: "Butter Croissants", description: "Flaky and buttery French croissants baked fresh daily.", price: 80, image: ["https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&h=600&fit=crop"], category: "Bakery", subCategory: "Pastry", sizes: ["2 pcs", "4 pcs"], bestseller: true, stock: 30, isActive: true, date: Date.now() },
    { name: "Multigrain Muffins", description: "Hearty multigrain muffins with seeds and oats.", price: 60, image: ["https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=600&h=600&fit=crop"], category: "Bakery", subCategory: "Muffins", sizes: ["2 pcs"], bestseller: false, stock: 20, isActive: true, date: Date.now() },
    { name: "Sourdough Loaf", description: "Artisanal sourdough loaf with a perfect chewy crust.", price: 120, image: ["https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=600&h=600&fit=crop"], category: "Bakery", subCategory: "Bread", sizes: ["1 loaf"], bestseller: false, stock: 15, isActive: true, date: Date.now() },

    // BEVERAGES
    { name: "Premium Coffee Beans", description: "Rich and dark roasted coffee beans.", price: 450, image: ["https://images.unsplash.com/photo-1559525839-b184a4d698c7?w=600&h=600&fit=crop"], category: "Beverages", subCategory: "Coffee", sizes: ["250g", "500g"], bestseller: true, stock: 50, isActive: true, date: Date.now() },
    { name: "Green Tea Bags", description: "Fresh green tea bags packed with antioxidants.", price: 180, image: ["https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&h=600&fit=crop"], category: "Beverages", subCategory: "Tea", sizes: ["25 bags", "50 bags"], bestseller: false, stock: 75, isActive: true, date: Date.now() },
    { name: "Fresh Orange Juice", description: "Cold-pressed 100% natural orange juice.", price: 90, image: ["https://images.unsplash.com/photo-1613478223719-2ab802602423?w=600&h=600&fit=crop"], category: "Beverages", subCategory: "Juice", sizes: ["500 ml", "1 L"], bestseller: true, stock: 55, isActive: true, date: Date.now() },
    { name: "Sparkling Water", description: "Naturally carbonated mineral water, refreshing taste.", price: 70, image: ["https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&h=600&fit=crop"], category: "Beverages", subCategory: "Water", sizes: ["500 ml", "1 L"], bestseller: false, stock: 90, isActive: true, date: Date.now() },
  ];

export const seedDatabase = async () => {
    try {
        const count = await productModel.countDocuments();
        if (count > 0) {
            console.log(`✅ DB already has ${count} products — skipping seed.`);
            // Backfill moderationStatus for any products that don't have it
            const backfilled = await productModel.updateMany(
                { moderationStatus: { $exists: false } },
                { $set: { moderationStatus: 'approved', isActive: true } }
            );
            if (backfilled.modifiedCount > 0) {
                console.log(`✅ Backfilled moderationStatus for ${backfilled.modifiedCount} products.`);
            }
            return;
        }
        await productModel.insertMany(groceryProducts);
        console.log(`✅ Database seeded with ${groceryProducts.length} grocery products.`);
    } catch (error) {
        console.error("Error seeding database: ", error);
    }
};
