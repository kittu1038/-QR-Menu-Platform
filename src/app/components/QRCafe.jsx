import React, { useState, useEffect } from "react";
import {
  Camera,
  Phone,
  Mail,
  MapPin,
  Instagram,
  Facebook,
  Plus,
  Trash2,
  Download,
  Printer,
  QrCode,
  AlertCircle,
  CheckCircle,
  Upload,
} from "lucide-react";

export default function QRCafe() {
  const [activeTab, setActiveTab] = useState("setup");
  const [cafeData, setCafeData] = useState({
    name: "",
    subtitle: "",
    phone: "",
    email: "",
    address: "",
    instagram: "",
    facebook: "",
    logoUrl: "",
  });
  const [menuCategories, setMenuCategories] = useState({});
  const [cafeId, setCafeId] = useState("");
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Input validation functions
  const validateCafeData = (data) => {
    const newErrors = {};

    if (!data.name || data.name.length < 2) {
      newErrors.name = "Cafe name kam se kam 2 characters ka hona chahiye";
    }

    if (data.phone && !/^\+?[\d\s-()]{10,}$/.test(data.phone)) {
      newErrors.phone = "Valid phone number enter kariye";
    }

    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      newErrors.email = "Valid email address enter kariye";
    }

    return newErrors;
  };

  const validateItem = (name, price, category) => {
    const newErrors = {};

    if (!name || name.length < 2) {
      newErrors.name = "Item name kam se kam 2 characters ka hona chahiye";
    }

    if (!price || isNaN(price) || price <= 0) {
      newErrors.price = "Valid price enter kariye (0 se zyada)";
    }

    if (!category) {
      newErrors.category = "Category select kariye";
    }

    return newErrors;
  };

  // Sanitize input to prevent XSS
  const sanitizeInput = (input) => {
    if (typeof input !== "string") return input;
    return input
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#x27;")
      .trim();
  };

  // Logo upload handler with validation
  const handleLogoUpload = (file) => {
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setErrors({ logo: "Sirf image files upload kar sakte hain" });
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setErrors({ logo: "Image size 2MB se kam honi chahiye" });
      return;
    }

    setLoading(true);
    const reader = new FileReader();

    reader.onload = (e) => {
      setCafeData((prev) => ({
        ...prev,
        logoUrl: e.target.result,
      }));
      setLoading(false);
      setErrors((prev) => ({ ...prev, logo: null }));
    };

    reader.onerror = () => {
      setErrors({ logo: "Image upload mein problem hui" });
      setLoading(false);
    };

    reader.readAsDataURL(file);
  };

  // Save cafe info with validation
  const saveCafeInfo = () => {
    const sanitizedData = {
      name: sanitizeInput(cafeData.name),
      subtitle: sanitizeInput(cafeData.subtitle),
      phone: sanitizeInput(cafeData.phone),
      email: sanitizeInput(cafeData.email),
      address: sanitizeInput(cafeData.address),
      instagram: sanitizeInput(cafeData.instagram),
      facebook: sanitizeInput(cafeData.facebook),
      logoUrl: cafeData.logoUrl,
    };

    const validationErrors = validateCafeData(sanitizedData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setCafeData(sanitizedData);
    setCafeId(`cafe_${Date.now()}`);
    setErrors({});
    setSuccessMessage("Cafe information successfully saved! 🎉");

    setTimeout(() => setSuccessMessage(""), 3000);
  };

  // Add new category
  const addCategory = (categoryName) => {
    const sanitizedName = sanitizeInput(categoryName);

    if (!sanitizedName || sanitizedName.length < 2) {
      setErrors({
        category: "Category name kam se kam 2 characters ka hona chahiye",
      });
      return;
    }

    if (menuCategories[sanitizedName]) {
      setErrors({ category: "Ye category already exist karti hai" });
      return;
    }

    setMenuCategories((prev) => ({
      ...prev,
      [sanitizedName]: [],
    }));

    setErrors((prev) => ({ ...prev, category: null }));
    setSuccessMessage(`${sanitizedName} category successfully added! ✅`);
    setTimeout(() => setSuccessMessage(""), 2000);
  };

  // Add item to category
  const addItem = (categoryName, itemData) => {
    const sanitizedItem = {
      name: sanitizeInput(itemData.name),
      price: parseFloat(itemData.price),
      description: sanitizeInput(itemData.description),
      isVeg: Boolean(itemData.isVeg),
      isVegan: Boolean(itemData.isVegan),
      isSpicy: Boolean(itemData.isSpicy),
      isGlutenFree: Boolean(itemData.isGlutenFree),
      imageUrl: itemData.imageUrl || "",
      id: Date.now(),
    };

    const validationErrors = validateItem(
      sanitizedItem.name,
      sanitizedItem.price,
      categoryName
    );

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setMenuCategories((prev) => ({
      ...prev,
      [categoryName]: [...prev[categoryName], sanitizedItem],
    }));

    setErrors({});
    setSuccessMessage("Item successfully added! 🍽️");
    setTimeout(() => setSuccessMessage(""), 2000);
  };

  // Delete item
  const deleteItem = (categoryName, itemId) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;

    setMenuCategories((prev) => ({
      ...prev,
      [categoryName]: prev[categoryName].filter((item) => item.id !== itemId),
    }));
  };

  // Delete category
  const deleteCategory = (categoryName) => {
    if (
      !window.confirm(
        `Are you sure you want to delete "${categoryName}" category?`
      )
    )
      return;

    setMenuCategories((prev) => {
      const newCategories = { ...prev };
      delete newCategories[categoryName];
      return newCategories;
    });
  };

  // Generate QR Code (placeholder - in real app would use proper QR library)
  const generateQRCode = () => {
    if (!cafeData.name || Object.keys(menuCategories).length === 0) {
      return null;
    }

    const menuUrl = `${window.location.origin}?cafe=${cafeId}`;
    return menuUrl;
  };

  // Image upload handler for items
  const handleItemImageUpload = (file, setItemForm) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors({ image: "Sirf image files upload kar sakte hain" });
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setErrors({ image: "Image size 2MB se kam honi chahiye" });
      return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
      setItemForm((prev) => ({
        ...prev,
        imageUrl: e.target.result,
      }));
      setErrors((prev) => ({ ...prev, image: null }));
    };

    reader.readAsDataURL(file);
  };

  // Components
  const ErrorMessage = ({ message }) =>
    message ? (
      <div className="error-message">
        <AlertCircle size={16} />
        {message}
      </div>
    ) : null;

  const SuccessMessage = ({ message }) =>
    message ? (
      <div className="success-message">
        <CheckCircle size={16} />
        {message}
      </div>
    ) : null;

  const CafeSetupForm = () => {
    const [formData, setFormData] = useState(cafeData);

    const handleSubmit = (e) => {
      e.preventDefault();
      setCafeData(formData);
      saveCafeInfo();
    };

    return (
      <div className="card fade-in">
        <h2 className="card-title">🏪 Cafe Setup</h2>

        <SuccessMessage message={successMessage} />

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Cafe Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                className="form-input"
                placeholder="The Yummy Place"
                required
              />
              <ErrorMessage message={errors.name} />
            </div>

            <div className="form-group">
              <label className="form-label">Subtitle/Description</label>
              <input
                type="text"
                value={formData.subtitle}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, subtitle: e.target.value }))
                }
                className="form-input"
                placeholder="Restaurant • Bar • Cocktail bar"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Logo Upload</label>
              <div className="file-upload">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleLogoUpload(e.target.files[0])}
                  className="file-upload-input"
                  id="logo-upload"
                />
                <label htmlFor="logo-upload" className="file-upload-label">
                  <Upload size={24} />
                  <span>Choose logo file</span>
                  <small>Max 2MB, JPG/PNG</small>
                </label>
              </div>
              {loading && <div className="loading-text">Uploading...</div>}
              {formData.logoUrl && (
                <img
                  src={formData.logoUrl}
                  alt="Logo"
                  className="logo-preview"
                />
              )}
              <ErrorMessage message={errors.logo} />
            </div>

            <div className="form-group">
              <label className="form-label">
                <Phone size={16} />
                Phone
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, phone: e.target.value }))
                }
                className="form-input"
                placeholder="+91 98765 43210"
              />
              <ErrorMessage message={errors.phone} />
            </div>

            <div className="form-group">
              <label className="form-label">
                <Mail size={16} />
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, email: e.target.value }))
                }
                className="form-input"
                placeholder="info@yourcafe.com"
              />
              <ErrorMessage message={errors.email} />
            </div>

            <div className="form-group">
              <label className="form-label">
                <MapPin size={16} />
                Address
              </label>
              <textarea
                value={formData.address}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, address: e.target.value }))
                }
                className="form-textarea"
                placeholder="123 Food Street, City Center"
                rows="3"
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <Instagram size={16} />
                Instagram
              </label>
              <input
                type="text"
                value={formData.instagram}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    instagram: e.target.value,
                  }))
                }
                className="form-input"
                placeholder="@yourcafe"
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <Facebook size={16} />
                Facebook
              </label>
              <input
                type="text"
                value={formData.facebook}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, facebook: e.target.value }))
                }
                className="form-input"
                placeholder="facebook.com/yourcafe"
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            💾 Save Cafe Information
          </button>
        </form>
      </div>
    );
  };

  const CategoryManager = () => {
    const [newCategoryName, setNewCategoryName] = useState("");

    const handleAddCategory = (e) => {
      e.preventDefault();
      addCategory(newCategoryName);
      setNewCategoryName("");
    };

    return (
      <div>
        <div className="card fade-in">
          <h2 className="card-title">📋 Menu Categories</h2>

          <SuccessMessage message={successMessage} />

          <form onSubmit={handleAddCategory} className="category-form">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              className="form-input"
              placeholder="e.g., Entrees, Beverages, Desserts"
            />
            <button type="submit" className="btn btn-success">
              <Plus size={20} />
              Add Category
            </button>
          </form>

          <ErrorMessage message={errors.category} />
        </div>

        {Object.keys(menuCategories).map((categoryName) => (
          <CategorySection
            key={categoryName}
            categoryName={categoryName}
            items={menuCategories[categoryName]}
            onAddItem={addItem}
            onDeleteItem={deleteItem}
            onDeleteCategory={deleteCategory}
          />
        ))}
      </div>
    );
  };

  const CategorySection = ({
    categoryName,
    items,
    onAddItem,
    onDeleteItem,
    onDeleteCategory,
  }) => {
    const [itemForm, setItemForm] = useState({
      name: "",
      price: "",
      description: "",
      isVeg: false,
      isVegan: false,
      isSpicy: false,
      isGlutenFree: false,
      imageUrl: "",
    });

    const handleImageUpload = (file) => {
      handleItemImageUpload(file, setItemForm);
    };

    const handleAddItem = (e) => {
      e.preventDefault();
      onAddItem(categoryName, itemForm);
      setItemForm({
        name: "",
        price: "",
        description: "",
        isVeg: false,
        isVegan: false,
        isSpicy: false,
        isGlutenFree: false,
        imageUrl: "",
      });
    };

    return (
      <div className="card category-section">
        <div className="category-header">
          <h3 className="category-title">{categoryName}</h3>
          <div className="category-actions">
            <span className="item-count">{items.length} items</span>
            <button
              onClick={() => onDeleteCategory(categoryName)}
              className="btn btn-danger"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        <form onSubmit={handleAddItem} className="item-form">
          <h4 className="form-subtitle">Add New Item</h4>

          <div className="item-form-grid">
            <div>
              <label className="form-label">Item Name *</label>
              <input
                type="text"
                value={itemForm.name}
                onChange={(e) =>
                  setItemForm((prev) => ({ ...prev, name: e.target.value }))
                }
                className="form-input"
                placeholder="Item name"
                required
              />
            </div>

            <div>
              <label className="form-label">Price (₹) *</label>
              <input
                type="number"
                step="0.01"
                value={itemForm.price}
                onChange={(e) =>
                  setItemForm((prev) => ({ ...prev, price: e.target.value }))
                }
                className="form-input"
                placeholder="Price"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              value={itemForm.description}
              onChange={(e) =>
                setItemForm((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              className="form-textarea"
              rows="2"
              placeholder="Item description (optional)"
            />
          </div>

          {/* Image Upload */}
          <div className="form-group">
            <label className="form-label">Item Image</label>
            <div className="image-upload-container">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e.target.files[0])}
                id={`image-upload-${categoryName}`}
                style={{ display: "none" }}
              />
              <label
                htmlFor={`image-upload-${categoryName}`}
                className="image-upload-btn"
              >
                <Upload size={16} />
                Choose Image
              </label>
              {itemForm.imageUrl && (
                <img
                  src={itemForm.imageUrl}
                  alt="Preview"
                  className="image-preview"
                />
              )}
              <ErrorMessage message={errors.image} />
            </div>
          </div>

          <div className="checkbox-group">
            {[
              { key: "isVeg", label: "🌱 Vegetarian" },
              { key: "isVegan", label: "🌿 Vegan" },
              { key: "isSpicy", label: "🌶️ Spicy" },
              { key: "isGlutenFree", label: "🚫🌾 Gluten-free" },
            ].map(({ key, label }) => (
              <label key={key} className="checkbox-label">
                <input
                  type="checkbox"
                  checked={itemForm[key]}
                  onChange={(e) =>
                    setItemForm((prev) => ({
                      ...prev,
                      [key]: e.target.checked,
                    }))
                  }
                  className="checkbox-input"
                />
                <span className="checkbox-text">{label}</span>
              </label>
            ))}
          </div>

          <button type="submit" className="btn btn-primary">
            Add Item
          </button>
        </form>

        <div className="menu-items-container">
          {items.map((item) => (
            <div key={item.id} className="menu-item">
              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="item-image"
                />
              )}
              <div className="item-content">
                <div className="item-header">
                  <h5 className="item-name">{item.name}</h5>
                  <p className="item-price">₹{item.price}</p>
                </div>
                {item.description && (
                  <p className="item-description">{item.description}</p>
                )}
                <div className="item-tags">
                  {item.isVeg && <span className="tag tag-veg">🌱 Veg</span>}
                  {item.isVegan && (
                    <span className="tag tag-vegan">🌿 Vegan</span>
                  )}
                  {item.isSpicy && (
                    <span className="tag tag-spicy">🌶️ Spicy</span>
                  )}
                  {item.isGlutenFree && (
                    <span className="tag tag-gluten-free">🚫🌾 GF</span>
                  )}
                </div>
              </div>
              <div className="item-actions">
                <button
                  onClick={() => onDeleteItem(categoryName, item.id)}
                  className="btn btn-danger"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
          {items.length === 0 && (
            <p className="empty-state">No items added yet</p>
          )}
        </div>
      </div>
    );
  };

  const MenuPreview = () => {
    const [activeCategory, setActiveCategory] = useState("");
    const categories = Object.keys(menuCategories);

    useEffect(() => {
      if (categories.length > 0 && !activeCategory) {
        setActiveCategory(categories[0]);
      }
    }, [categories, activeCategory]);

    if (!cafeData.name) {
      return (
        <div className="card text-center">
          <Camera size={48} className="empty-icon" />
          <h3 className="empty-title">Setup Required</h3>
          <p className="empty-text">Complete cafe setup to see preview!</p>
        </div>
      );
    }

    return (
      <div className="menu-preview-container">
        <div className="menu-preview">
          <div className="preview-header">
            {cafeData.logoUrl && (
              <img src={cafeData.logoUrl} alt="Logo" className="preview-logo" />
            )}
            <h2 className="preview-title">{cafeData.name}</h2>
            <p className="preview-subtitle">
              {cafeData.subtitle || "Restaurant • Bar • Cafe"}
            </p>
          </div>

          {categories.length > 0 && (
            <div className="preview-categories">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`category-tab ${
                    activeCategory === category ? "active" : ""
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          )}

          <div className="preview-items">
            {activeCategory && menuCategories[activeCategory] ? (
              <div>
                <h3 className="preview-category-title">{activeCategory}</h3>
                <p className="preview-category-subtitle">
                  Served with pasta or fries
                </p>

                {menuCategories[activeCategory].map((item) => (
                  <div key={item.id} className="preview-item">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="item-image"
                      />
                    ) : (
                      <div
                        className="item-image"
                        style={{
                          background:
                            "linear-gradient(135deg, #a855f7 0%, #7e22ce 100%)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "white",
                          fontSize: "1.5rem",
                          borderRadius: "10px",
                        }}
                      >
                        🍽️
                      </div>
                    )}
                    <div className="item-details">
                      <h4 className="item-name-preview">{item.name}</h4>
                      {item.description && (
                        <p className="item-description-preview">
                          {item.description}
                        </p>
                      )}
                      <div className="item-tags-preview">
                        {item.isVeg && (
                          <span className="tag-preview tag-veg-preview">
                            🌱 Veg
                          </span>
                        )}
                        {item.isVegan && (
                          <span className="tag-preview tag-vegan-preview">
                            🌿 Vegan
                          </span>
                        )}
                        {item.isSpicy && (
                          <span className="tag-preview tag-spicy-preview">
                            🌶️ Spicy
                          </span>
                        )}
                        {item.isGlutenFree && (
                          <span className="tag-preview tag-gluten-free-preview">
                            🚫🌾 GF
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="item-price-preview">₹{item.price}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-preview">
                <p className="empty-text">
                  Add categories and items to see menu preview!
                </p>
              </div>
            )}
          </div>

          {(cafeData.instagram || cafeData.facebook) && (
            <div className="preview-social">
              <div className="social-links">
                {cafeData.instagram && (
                  <a
                    href={`https://instagram.com/${cafeData.instagram.replace(
                      "@",
                      ""
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-link instagram"
                  >
                    <Instagram size={16} />
                    Instagram
                  </a>
                )}
                {cafeData.facebook && (
                  <a
                    href={cafeData.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-link facebook"
                  >
                    <Facebook size={16} />
                    Facebook
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const QRGenerator = () => {
    const qrUrl = generateQRCode();

    if (!qrUrl) {
      return (
        <div className="card text-center">
          <QrCode size={48} className="empty-icon" />
          <h3 className="empty-title">QR Code Ready</h3>
          <p className="empty-text">
            Complete setup and add menu items to generate QR code!
          </p>
        </div>
      );
    }

    return (
      <div className="card qr-section">
        <h2 className="card-title">
          <QrCode size={24} />
          QR Code Generator
        </h2>

        <div className="qr-display">
          <div className="qr-placeholder">
            <QrCode size={120} />
          </div>
        </div>

        <div className="qr-url-container">
          <p className="qr-url-label">Menu URL:</p>
          <div className="qr-url">
            <code>{qrUrl}</code>
          </div>
        </div>

        <div className="qr-actions">
          <button className="btn btn-success">
            <Download size={20} />
            Download QR
          </button>
          <button className="btn btn-primary">
            <Printer size={20} />
            Print QR
          </button>
        </div>

        <div className="instructions">
          <h4 className="instructions-title">📋 Instructions:</h4>
          <ol className="instructions-list">
            <li>Download or print the QR code</li>
            <li>Place it on your tables/counter</li>
            <li>Customers scan to view your digital menu!</li>
          </ol>
        </div>
      </div>
    );
  };

  // Main render
  return (
    <div className="qr-menu-platform">
      <div className="app-container">
        {/* Header */}
        <div className="app-header">
          <h1 className="app-title">🍽️ QR Menu Platform</h1>
          <p className="app-subtitle">
            Professional restaurant-style digital menus with React & Security!
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="nav-tabs-container">
          <div className="nav-tabs">
            <button
              onClick={() => setActiveTab("setup")}
              className={`tab-button ${activeTab === "setup" ? "active" : ""}`}
            >
              🏪 Setup
            </button>
            <button
              onClick={() => setActiveTab("categories")}
              className={`tab-button ${
                activeTab === "categories" ? "active" : ""
              }`}
            >
              📋 Menu
            </button>
            <button
              onClick={() => setActiveTab("preview")}
              className={`tab-button ${
                activeTab === "preview" ? "active" : ""
              }`}
            >
              👀 Preview
            </button>
            <button
              onClick={() => setActiveTab("qr")}
              className={`tab-button ${activeTab === "qr" ? "active" : ""}`}
            >
              📱 QR Code
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {activeTab === "setup" && <CafeSetupForm />}
          {activeTab === "categories" && <CategoryManager />}
          {activeTab === "preview" && <MenuPreview />}
          {activeTab === "qr" && <QRGenerator />}
        </div>

        {/* Footer */}
        <div className="app-footer">
          <p>Built with React • Secure • Scalable • Professional</p>
        </div>
      </div>
    </div>
  );
}
