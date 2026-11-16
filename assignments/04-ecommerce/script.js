
/* SOLE CLUB - CSC336 Assignment 4 */

// Our product catalog: one array of product objects
const products = [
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

// Keep track of the cart and selected products
let cart = [];
let selectedIds = [];

// Get elements from our HTML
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

// Update the Add Selected button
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

  // Checkbox for selecting multiple products
  const label = document.createElement("label");
  label.className = "select-label";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "select-checkbox";
  checkbox.checked = selectedIds.includes(product.id);

  label.append(checkbox, document.createTextNode(" Select"));

  // Highlight selected cards using a CSS class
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

// Render products with filtering and sorting
function renderProducts() {
  productGrid.innerHTML = "";

  const chosenCategory = categoryFilter.value;
  const chosenSort = sortBy.value;

  // Filter products by category
  let visibleProducts = products.filter(function(product) {
    return chosenCategory === "all" ||
      product.category === chosenCategory;
  });

  // Sort the visible products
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

  // Call the same render function for each product
  visibleProducts.forEach(function(product) {
    renderProduct(product);
  });

  productCount.textContent =
    visibleProducts.length + " products";

  updateSelectedButton();
}

// Draw the shopping cart
function renderCart() {
  cartItems.innerHTML = "";

  // Display every item in the cart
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

  // Use map to get the prices from cart items
  const prices = cart.map(function(product) {
    return product.price;
  });

  // Add all the prices together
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

// Add all checked products to the cart
addSelectedButton.addEventListener("click", function() {
  const selectedProducts = products.filter(function(product) {
    return selectedIds.includes(product.id);
  });

  selectedProducts.forEach(function(product) {
    cart.push(product);
  });

  // Clear the checkboxes after adding
  selectedIds = [];

  renderProducts();
  renderCart();
});

// Clear everything from the cart
clearCartButton.addEventListener("click", function() {
  cart = [];
  renderCart();
});

// Change displayed products when category changes
categoryFilter.addEventListener("change", function() {
  renderProducts();
});

// Change product order when sorting changes
sortBy.addEventListener("change", function() {
  renderProducts();
});

// Display the store when the page first loads
renderProducts();
renderCart();
