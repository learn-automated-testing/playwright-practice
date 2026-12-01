/** A product as the Shop API returns it (GET /api/shop/products). */
export interface Product {
  id: number;
  sku: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  image: string;
  category: "Electronics" | "Accessories" | "Office Supplies" | "Furniture";
  rating: number;
  onSale: boolean;
  stock: number;
  inStock: boolean;
}

/** One line in the cart: a product and how many of it. */
export interface CartLine {
  product: Pick<Product, "id" | "name" | "price">;
  quantity: number;
}
