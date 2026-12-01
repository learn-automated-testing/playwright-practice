import * as z from "zod";

/**
 * The Shop API's responses, as schemas: `as Product` only tells TypeScript what you hope,
 * `ProductSchema.parse(body)` checks it at runtime (module 4, lesson 2).
 * Shapes follow https://practiceautomatedtesting.com/api (openapi.json).
 */
export const ProductSchema = z.object({
  id: z.number().int(),
  sku: z.string(),
  name: z.string(),
  description: z.string(),
  price: z.number(),
  originalPrice: z.number(),
  image: z.string(),
  category: z.enum(["Electronics", "Accessories", "Office Supplies", "Furniture"]),
  rating: z.number(),
  onSale: z.boolean(),
  stock: z.number().int().min(0),
  inStock: z.boolean(),
});

export const ProductListSchema = z.object({
  items: z.array(ProductSchema),
  page: z.number().int(),
  limit: z.number().int(),
  total: z.number().int(),
  totalPages: z.number().int(),
  priceRange: z.object({ min: z.number(), max: z.number() }),
});

export const CartItemSchema = z.strictObject({
  productId: z.number().int(),
  sku: z.string(),
  name: z.string(),
  image: z.string(),
  price: z.number(),
  quantity: z.number().int().min(1),
  lineTotal: z.number(),
});

export const CartSchema = z.object({
  items: z.array(CartItemSchema),
  itemCount: z.number().int(),
  subtotal: z.number(),
  shipping: z.number(),
  tax: z.number(),
  total: z.number(),
  currency: z.string(),
});

export const OrderSchema = z.object({
  id: z.string().regex(/^ORD-\d+$/),
  status: z.enum(["paid", "cancelled"]),
  createdAt: z.string(),
  items: z.array(CartItemSchema),
  itemCount: z.number().int(),
  subtotal: z.number(),
  shipping: z.number(),
  tax: z.number(),
  total: z.number(),
  currency: z.string(),
});

export const ErrorSchema = z.strictObject({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.array(z.object({ field: z.string(), message: z.string() })).min(1).optional(),
  }),
});

export type ApiProduct = z.infer<typeof ProductSchema>;
export type ApiCart = z.infer<typeof CartSchema>;
