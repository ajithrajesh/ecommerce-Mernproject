import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "./models/Product.js";

dotenv.config();

const products = [
  {
    name: "Nike Air Max Runner",
    price: 4999,
    category: "Men",
    brand: "Nike",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff",
    description: "Comfortable running shoes for men",
    isActive: true
  },
  {
    name: "Adidas Ultraboost",
    price: 5999,
    category: "Men",
    brand: "Adidas",
    image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5",
    description: "Premium sports shoes with soft cushioning",
    isActive: true
  },
  {
    name: "Puma Street Rider",
    price: 3499,
    category: "Casual",
    brand: "Puma",
    image: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519",
    description: "Stylish casual shoes for everyday use",
    isActive: true
  },
  {
    name: "Reebok Flex Run",
    price: 2999,
    category: "Running",
    brand: "Reebok",
    image: "https://images.unsplash.com/photo-1543508282-6319a3e2621f",
    description: "Lightweight running shoes",
    isActive: true
  },
  {
    name: "Nike Court Vision",
    price: 4599,
    category: "Men",
    brand: "Nike",
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772",
    description: "Classic sneakers for daily wear",
    isActive: true
  },
  {
    name: "Adidas Cloudfoam Women",
    price: 3899,
    category: "Women",
    brand: "Adidas",
    image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a",
    description: "Soft and comfortable women shoes",
    isActive: true
  },
  {
    name: "Puma Kids Runner",
    price: 1999,
    category: "Kids",
    brand: "Puma",
    image: "https://images.unsplash.com/photo-1514989940723-e8e51635b782",
    description: "Comfortable shoes for kids",
    isActive: true
  },
  {
    name: "Nike Revolution 6",
    price: 3299,
    category: "Running",
    brand: "Nike",
    image: "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb",
    description: "Durable running shoes",
    isActive: true
  },
  {
    name: "Adidas Daily 3.0",
    price: 2799,
    category: "Casual",
    brand: "Adidas",
    image: "https://images.unsplash.com/photo-1560769629-975ec94e6a86",
    description: "Casual sneakers for daily outfit",
    isActive: true
  },
  {
    name: "Reebok Training Pro",
    price: 3699,
    category: "Sports",
    brand: "Reebok",
    image: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77",
    description: "Training shoes for sports activities",
    isActive: true
  },
  {
    name: "Puma Smash V2",
    price: 2599,
    category: "Casual",
    brand: "Puma",
    image: "https://images.unsplash.com/photo-1603808033192-082d6919d3e1",
    description: "Simple casual sneakers",
    isActive: true
  },
  {
    name: "Nike Women Flex",
    price: 4299,
    category: "Women",
    brand: "Nike",
    image: "https://images.unsplash.com/photo-1595341888016-a392ef81b7de",
    description: "Flexible and stylish women shoes",
    isActive: true
  },
  {
    name: "Adidas Kids Sport",
    price: 2199,
    category: "Kids",
    brand: "Adidas",
    image: "https://images.unsplash.com/photo-1579338559194-a162d19bf842",
    description: "Sport shoes for kids",
    isActive: true
  },
  {
    name: "Reebok Classic Leather",
    price: 3999,
    category: "Casual",
    brand: "Reebok",
    image: "https://images.unsplash.com/photo-1552346154-21d32810aba3",
    description: "Classic leather-style casual shoes",
    isActive: true
  },
  {
    name: "Nike Sports Pro",
    price: 5499,
    category: "Sports",
    brand: "Nike",
    image: "https://images.unsplash.com/photo-1491553895911-0055eca6402d",
    description: "Sports shoes with strong grip",
    isActive: true
  }
];

const seedProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL);

    await Product.insertMany(products);

    console.log("Products inserted successfully");

    process.exit();
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

seedProducts();