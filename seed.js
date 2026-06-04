const mongoose = require('mongoose');
const Product = require('./models/Product');
require('dotenv').config();

const products = [
    // Electronics
    {
        name: 'Sony WH-1000XM5 Headphones',
        description: 'Industry-leading noise canceling with Auto NC Optimizer. Up to 30-hour battery life. Multi-point connection lets you switch between two Bluetooth devices.',
        price: 24999,
        originalPrice: 34990,
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500&q=80',
        images: ['https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500&q=80'],
        stock: 45,
        rating: 4.8,
        numReviews: 1240,
        brand: 'Sony',
        tags: ['headphones', 'wireless', 'noise-canceling'],
        isFeatured: true
    },
    {
        name: 'Apple MacBook Air M2',
        description: 'Supercharged by the next-generation M2 chip, MacBook Air can handle even the most demanding workflows with ease. Up to 18 hours battery life.',
        price: 114900,
        originalPrice: 119900,
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&q=80',
        images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&q=80'],
        stock: 20,
        rating: 4.9,
        numReviews: 3200,
        brand: 'Apple',
        tags: ['laptop', 'macbook', 'apple'],
        isFeatured: true
    },
    {
        name: 'Samsung Galaxy S24 Ultra',
        description: 'The ultimate Galaxy AI experience. Built-in S Pen, 200MP camera, titanium frame. The most powerful Galaxy phone ever made.',
        price: 129999,
        originalPrice: 134999,
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500&q=80',
        images: ['https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500&q=80'],
        stock: 35,
        rating: 4.7,
        numReviews: 890,
        brand: 'Samsung',
        tags: ['smartphone', 'android', 'samsung'],
        isFeatured: true
    },
    {
        name: 'Canon EOS R50 Camera',
        description: 'Content creator camera with 24.2MP APS-C sensor, 4K video, and AI-powered autofocus. Perfect for vloggers and photographers.',
        price: 64995,
        originalPrice: 74995,
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&q=80',
        images: ['https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&q=80'],
        stock: 15,
        rating: 4.6,
        numReviews: 420,
        brand: 'Canon',
        tags: ['camera', 'mirrorless', 'photography'],
        isFeatured: false
    },

    // Fashion
    {
        name: 'Premium Leather Jacket',
        description: 'Genuine leather biker jacket with quilted lining. Classic asymmetric zip front, multiple pockets, and adjustable waist belt.',
        price: 8999,
        originalPrice: 14999,
        category: 'Fashion',
        image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&q=80',
        images: ['https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&q=80'],
        stock: 60,
        rating: 4.5,
        numReviews: 780,
        brand: 'StyleCraft',
        tags: ['jacket', 'leather', 'fashion'],
        isFeatured: true
    },
    {
        name: 'Nike Air Max 270',
        description: 'Max Air cushioning unit brings unrivaled, all-day comfort. Engineered mesh upper provides breathability and a modern look.',
        price: 12995,
        originalPrice: 14995,
        category: 'Fashion',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80',
        images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80'],
        stock: 80,
        rating: 4.6,
        numReviews: 2100,
        brand: 'Nike',
        tags: ['shoes', 'sneakers', 'nike'],
        isFeatured: true
    },
    {
        name: 'Classic Denim Jacket',
        description: 'Timeless denim jacket with button front closure, two chest pockets, and adjustable button cuffs. Perfect for layering.',
        price: 2499,
        originalPrice: 3999,
        category: 'Fashion',
        image: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=500&q=80',
        images: ['https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=500&q=80'],
        stock: 100,
        rating: 4.3,
        numReviews: 560,
        brand: 'UrbanWear',
        tags: ['denim', 'jacket', 'casual'],
        isFeatured: false
    },

    // Home & Living
    {
        name: 'Minimalist Desk Lamp',
        description: 'LED desk lamp with 5 color temperatures and 5 brightness levels. USB-C charging port, touch control, and memory function.',
        price: 2299,
        originalPrice: 3499,
        category: 'Home & Living',
        image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&q=80',
        images: ['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&q=80'],
        stock: 200,
        rating: 4.4,
        numReviews: 890,
        brand: 'LuminaHome',
        tags: ['lamp', 'led', 'desk'],
        isFeatured: false
    },
    {
        name: 'Luxury Scented Candle Set',
        description: 'Set of 6 premium soy wax candles with wooden wicks. Scents include lavender, vanilla, sandalwood, rose, jasmine, and cedar.',
        price: 1899,
        originalPrice: 2599,
        category: 'Home & Living',
        image: 'https://images.unsplash.com/photo-1608181831718-c9fbe8f9bf04?w=500&q=80',
        images: ['https://images.unsplash.com/photo-1608181831718-c9fbe8f9bf04?w=500&q=80'],
        stock: 150,
        rating: 4.7,
        numReviews: 340,
        brand: 'AromaCraft',
        tags: ['candles', 'aromatherapy', 'home'],
        isFeatured: false
    },

    // Sports
    {
        name: 'Yoga Mat Premium',
        description: 'Extra thick 6mm TPE yoga mat with alignment lines. Non-slip texture on both sides, carrying strap included. Eco-friendly material.',
        price: 1599,
        originalPrice: 2499,
        category: 'Sports',
        image: 'https://images.unsplash.com/photo-1601925228133-7a6f40d5b7b0?w=500&q=80',
        images: ['https://images.unsplash.com/photo-1601925228133-7a6f40d5b7b0?w=500&q=80'],
        stock: 300,
        rating: 4.5,
        numReviews: 1200,
        brand: 'ZenFlex',
        tags: ['yoga', 'fitness', 'mat'],
        isFeatured: false
    },

    // Beauty
    {
        name: 'Vitamin C Serum',
        description: '20% Vitamin C brightening serum with hyaluronic acid and niacinamide. Reduces dark spots, boosts collagen, and hydrates skin.',
        price: 899,
        originalPrice: 1499,
        category: 'Beauty',
        image: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=500&q=80',
        images: ['https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=500&q=80'],
        stock: 500,
        rating: 4.6,
        numReviews: 2800,
        brand: 'GlowLab',
        tags: ['serum', 'skincare', 'vitamin-c'],
        isFeatured: false
    },

    // Books
    {
        name: 'Atomic Habits — James Clear',
        description: 'No.1 bestseller. An easy and proven way to build good habits and break bad ones. Transform your life with tiny changes.',
        price: 499,
        originalPrice: 799,
        category: 'Books',
        image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&q=80',
        images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&q=80'],
        stock: 1000,
        rating: 4.9,
        numReviews: 15000,
        brand: 'Penguin Books',
        tags: ['self-help', 'habits', 'productivity'],
        isFeatured: true
    }
];

const seedProducts = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB Connected for seeding...');

        await Product.deleteMany({});
        console.log('🗑️  Old products cleared');

        const inserted = await Product.insertMany(products);
        console.log(`✅ ${inserted.length} products seeded successfully!`);

        console.log('\n📦 Seeded Products:');
        inserted.forEach(p => console.log(`  • ${p.name} (${p.category}) — ₹${p.price}`));

        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding error:', error.message);
        process.exit(1);
    }
};

seedProducts();
