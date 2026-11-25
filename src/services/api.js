const BASE_URL = 'https://dummyjson.com';

function normalize(product) {
  return {
    id: String(product.id),
    name: product.title,
    unit: `${product.weight || product.stock || 1} ${product.weight ? 'g' : 'pcs'}, Price`,
    price: `$${product.price.toFixed(2)}`,
    image: product.thumbnail,
    category: product.category,
    description: product.description,
    rating: product.rating,
  };
}

export async function fetchGroceries(limit = 10) {
  const res = await fetch(`${BASE_URL}/products/category/groceries?limit=${limit}`);
  const data = await res.json();
  return (data.products || []).map(normalize);
}

export async function fetchProducts(limit = 20, skip = 0) {
  const res = await fetch(`${BASE_URL}/products?limit=${limit}&skip=${skip}`);
  const data = await res.json();
  return (data.products || []).map(normalize);
}

export async function fetchByCategory(category, limit = 20) {
  const encoded = encodeURIComponent(category);
  const res = await fetch(`${BASE_URL}/products/category/${encoded}?limit=${limit}`);
  const data = await res.json();
  return (data.products || []).map(normalize);
}

export async function searchProducts(query) {
  if (!query.trim()) return fetchProducts(20);
  const res = await fetch(`${BASE_URL}/products/search?q=${encodeURIComponent(query)}`);
  const data = await res.json();
  return (data.products || []).map(normalize);
}

export const CATEGORIES = [
  { id: '1', title: 'Groceries', apiKey: 'groceries', bg: '#E9F7EF', border: '#82E0AA', image: 'https://cdn.dummyjson.com/product-images/21/thumbnail.jpg' },
  { id: '2', title: 'Beauty', apiKey: 'beauty', bg: '#FEF5E7', border: '#F8C471', image: 'https://cdn.dummyjson.com/product-images/1/thumbnail.jpg' },
  { id: '3', title: 'Furniture', apiKey: 'furniture', bg: '#FDEDEC', border: '#F5B7B1', image: 'https://cdn.dummyjson.com/product-images/26/thumbnail.jpg' },
  { id: '4', title: 'Fragrances', apiKey: 'fragrances', bg: '#F5EEF8', border: '#D7BDE2', image: 'https://cdn.dummyjson.com/product-images/11/thumbnail.jpg' },
  { id: '5', title: 'Electronics', apiKey: 'laptops', bg: '#FEF9E7', border: '#F9E79F', image: 'https://cdn.dummyjson.com/product-images/6/thumbnail.jpg' },
  { id: '6', title: 'Skincare', apiKey: 'skin-care', bg: '#E8F8F5', border: '#A3E4D7', image: 'https://cdn.dummyjson.com/product-images/39/thumbnail.jpg' },
];
