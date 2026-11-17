
/* SOLE CLUB - CSC336 ASSIGNMENT 5 */

// Original products from Assignment 4
const starterProducts = [
  {
    id: 1,
    name: "Redline Runner",
    price: 89.99,
    description: "Lightweight running sneakers for everyday miles.",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
    category: "running"
  },
  {
    id: 2,
    name: "Court Classic",
    price: 74.99,
    description: "Clean, comfortable sneakers for casual outfits.",
    image: "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=600",
    category: "lifestyle"
  },
  {
    id: 3,
    name: "Street Legend",
    price: 119.99,
    description: "Classic streetwear style with a modern look.",
    image: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600",
    category: "lifestyle"
  },
  {
    id: 4,
    name: "Velocity Pro",
    price: 139.99,
    description: "Performance sneakers built for speed and comfort.",
    image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600",
    category: "running"
  },
  {
    id: 5,
    name: "Everyday Essential",
    price: 64.99,
    description: "A versatile sneaker for any everyday outfit.",
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600",
    category: "lifestyle"
  },
  {
    id: 6,
    name: "Power Trainer",
    price: 99.99,
    description: "Supportive sneakers for lifting and gym workouts.",
    image: "https://images.unsplash.com/photo-1600269452121-4f2416e55c28?w=600",
    category: "training"
  },
  {
    id: 7,
    name: "Sprint Elite",
    price: 109.99,
    description: "Breathable running shoes for active lifestyles.",
    image: "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=600",
    category: "running"
  },
  {
    id: 8,
    name: "Gym Flex",
    price: 84.99,
    description: "Flexible, comfortable shoes for training days.",
    image: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600",
    category: "training"
  }
];

// LOCAL STORAGE

const storageKey = "soleClubProducts";

// Load products when the page starts
function loadProducts() {
  const savedProducts = localStorage.getItem(storageKey);

  // First visit: use original catalog
  if (savedProducts === null) {
    return starterProducts.slice();
  }

  // Convert saved JSON back into an array
  try {
    const parsedProducts = JSON.parse(savedProducts);

    if (Array.isArray(parsedProducts)) {
      return parsedProducts;
    }
  } catch (error) {
    console.log("Could not load saved products.");
  }

  return starterProducts.slice();
}

// Save product array to browser storage
function saveProducts() {
  localStorage.setItem(storageKey, JSON.stringify(products));
}

// Store data
let products = loadProducts();
let cart = [];
let selectedIds = [];

// HTML elements
const productGrid = document.getElementById("product-grid");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const cartCount = document.getElementById("cart-count");
const headerCartCount = document.getElementById("header-cart-count");
const emptyCart = document.getElementById("empty-cart");
const addSelectedButton = document.getElementById("add-selected");
const clearCartButton = document.getElementById("clear-cart");
const categoryFilter = document.getElementById("category-filter");
const sortBy = document.getElementById("sort-by");
const productCount = document.getElementById("product-count");

// New inventory form elements
const productForm = document.getElementById("product-form");
const formMessage = document.getElementById("form-message");
const resetStoreButton = document.getElementById("reset-store");

// Update Add Selected button
function updateSelectedButton() {
  const count = selectedIds.length;

  addSelectedButton.disabled = count === 0;

  if (count === 0) {
    addSelectedButton.textContent = "Add Selected to Cart";
  } else {
    addSelectedButton.textContent =
      "Add " + count + " Items to Cart";
  }
}

// Draw one product card
function renderProduct(product) {
  const card = document.createElement("div");
  card.className = "product-card";

  const image = document.createElement("img");
  image.className = "product-photo";
  image.src = product.image;
  image.alt = product.name;

  const info = document.createElement("div");
  info.className = "product-info";

  const category = document.createElement("span");
  category.className = "category-tag";
  category.textContent = product.category;

  const name = document.createElement("h3");
  name.className = "product-name";
  name.textContent = product.name;

  const price = document.createElement("p");
  price.className = "product-price";
  price.textContent = "$" + product.price.toFixed(2);

  const description = document.createElement("p");
  description.className = "product-description";
  description.textContent = product.description;

  const actions = document.createElement("div");
  actions.className = "product-actions";

  // Product checkbox
  const label = document.createElement("label");
  label.className = "select-label";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "select-checkbox";
  checkbox.checked = selectedIds.includes(product.id);

  label.append(checkbox, document.createTextNode(" Select"));

  // Highlight selected product
  card.classList.toggle("selected", checkbox.checked);

  checkbox.addEventListener("change", function() {
    if (checkbox.checked) {
      selectedIds.push(product.id);
    } else {
      selectedIds = selectedIds.filter(function(id) {
        return id !== product.id;
      });
    }

    card.classList.toggle("selected", checkbox.checked);
    updateSelectedButton();
  });

  // Individual Add to Cart button
  const addButton = document.createElement("button");
  addButton.className = "add-button";
  addButton.textContent = "Add to Cart";

  addButton.addEventListener("click", function() {
    cart.push(product);
    renderCart();
  });

  actions.append(label, addButton);
  info.append(category, name, price, description, actions);
  card.append(image, info);
  productGrid.append(card);
}

// Render all visible products
function renderProducts() {
  productGrid.innerHTML = "";

  const chosenCategory = categoryFilter.value;
  const chosenSort = sortBy.value;

  // Filter catalog
  let visibleProducts = products.filter(function(product) {
    return chosenCategory === "all" ||
      product.category === chosenCategory;
  });

  // Sort catalog
  if (chosenSort === "price-low") {
    visibleProducts.sort(function(a, b) {
      return a.price - b.price;
    });
  } else if (chosenSort === "price-high") {
    visibleProducts.sort(function(a, b) {
      return b.price - a.price;
    });
  } else if (chosenSort === "name") {
    visibleProducts.sort(function(a, b) {
      return a.name.localeCompare(b.name);
    });
  }

  // Create a card for each product
  visibleProducts.forEach(function(product) {
    renderProduct(product);
  });

  productCount.textContent =
    visibleProducts.length + " products";

  updateSelectedButton();
}

// Render shopping cart
function renderCart() {
  cartItems.innerHTML = "";

  cart.forEach(function(product) {
    const item = document.createElement("li");
    item.className = "cart-item";

    const itemName = document.createElement("span");
    itemName.className = "cart-item-name";
    itemName.textContent = product.name;

    const itemPrice = document.createElement("span");
    itemPrice.className = "cart-item-price";
    itemPrice.textContent = "$" + product.price.toFixed(2);

    item.append(itemName, itemPrice);
    cartItems.append(item);
  });

  // Map cart objects to prices
  const prices = cart.map(function(product) {
    return product.price;
  });

  let total = 0;

  prices.forEach(function(price) {
    total += price;
  });

  const count = cart.length;
  const itemWord = count === 1 ? "item" : "items";

  cartTotal.textContent =
    "Total: $" + total.toFixed(2) +
    " (" + count + " " + itemWord + ")";

  cartCount.textContent = count;
  headerCartCount.textContent = count;
  emptyCart.hidden = count > 0;
  clearCartButton.disabled = count === 0;
}

// ADD NEW PRODUCT FORM

productForm.addEventListener("submit", function(event) {
  // Stop the page from refreshing
  event.preventDefault();

  // Read values from the form
  const name = document.getElementById("new-name").value.trim();

  // Number() converts the text value into a real number
  const price = Number(
    document.getElementById("new-price").value
  );

  const description = document.getElementById(
    "new-description"
  ).value.trim();

  const category = document.getElementById(
    "new-category"
  ).value;

  const image = document.getElementById(
    "new-image"
  ).value.trim();

  // CUSTOM VALIDATION: No duplicate product names
  const duplicates = products.filter(function(product) {
    return product.name.toLowerCase() === name.toLowerCase();
  });

  if (duplicates.length > 0) {
    formMessage.textContent =
      "A product with this name already exists!";
    formMessage.className = "form-message error";
    return;
  }

  // Find a new unique product ID
  let nextId = 1;

  products.forEach(function(product) {
    if (product.id >= nextId) {
      nextId = product.id + 1;
    }
  });

  // Build an object matching the starter products
  const newProduct = {
    id: nextId,
    name: name,
    price: price,
    description: description,
    image: image,
    category: category
  };

  // Add product to the array
  products.push(newProduct);

  // Save the updated catalog
  saveProducts();

  // Show the full catalog including the new product
  categoryFilter.value = "all";
  sortBy.value = "featured";

  renderProducts();

  // Clear the form
  productForm.reset();

  // Success message
  formMessage.textContent =
    name + " was added to your store!";
  formMessage.className = "form-message success";
});

// RESET STORE BUTTON

resetStoreButton.addEventListener("click", function() {
  // Remove saved products
  localStorage.removeItem(storageKey);

  // Restore original eight sneakers
  products = starterProducts.slice();

  // Reset other store information
  cart = [];
  selectedIds = [];

  categoryFilter.value = "all";
  sortBy.value = "featured";

  productForm.reset();

  renderProducts();
  renderCart();

  formMessage.textContent =
    "Store reset! Original products restored.";
  formMessage.className = "form-message success";
});

// Add multiple selected items
addSelectedButton.addEventListener("click", function() {
  const selectedProducts = products.filter(function(product) {
    return selectedIds.includes(product.id);
  });

  selectedProducts.forEach(function(product) {
    cart.push(product);
  });

  // Clear checkboxes after adding
  selectedIds = [];

  renderProducts();
  renderCart();
});

// Clear shopping cart
clearCartButton.addEventListener("click", function() {
  cart = [];
  renderCart();
});

// Category filter
categoryFilter.addEventListener("change", function() {
  renderProducts();
});

// Sort dropdown
sortBy.addEventListener("change", function() {
  renderProducts();
});

// Start the store
renderProducts();
renderCart();
