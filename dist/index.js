import express from "express";
const app = express();
app.use(express.json());
let products = [
    { id: 1, name: "Iphone 15 Pro", price: 29990000, category: "Phone" },
    { id: 2, name: "Macbook Air M2", price: 24990000, category: "Laptop" },
    { id: 3, name: "AirPods Pro 2", price: 5990000, category: "Accessory" },
];
let nextId = products.length ? Math.max(...products.map((p) => p.id)) + 1 : 1;
function isPositiveNumber(value) {
    return typeof value === "number" && Number.isFinite(value) && value > 0;
}
function findProductIndexById(id) {
    return products.findIndex((p) => p.id === id);
}
function validateCreateProduct(body) {
    const errors = [];
    if (typeof body.name !== "string" || body.name.trim().length < 5) {
        errors.push("name must be a string with at least 5 characters.");
    }
    if (!isPositiveNumber(body.price)) {
        errors.push("price must be a positive number.");
    }
    if (body.category !== undefined && typeof body.category !== "string") {
        errors.push("category must be a string if provided.");
    }
    return errors;
}
function validateUpdateProduct(body) {
    const errors = [];
    const allowedKeys = ["name", "price", "category"];
    for (const key of Object.keys(body)) {
        if (!allowedKeys.includes(key)) {
            errors.push(`Unknown field: ${key}`);
        }
    }
    if ("name" in body) {
        if (typeof body.name !== "string" || body.name.trim().length < 3) {
            errors.push("name must be a string with at least 3 characters.");
        }
    }
    if ("price" in body) {
        if (!isPositiveNumber(body.price)) {
            errors.push("price must be a positive number.");
        }
    }
    if ("category" in body) {
        if (body.category !== undefined && typeof body.category !== "string") {
            errors.push("category must be a string if provided.");
        }
    }
    if (!("name" in body) && !("price" in body) && !("category" in body)) {
        errors.push("At least one of name/price/category must be provided.");
    }
    return errors;
}
// ===== Routes =====
app.get("/products", (req, res) => {
    const { name, page = "1", limit = "10" } = req.query;
    let filtered = products;
    if (typeof name === "string" && name.trim() !== "") {
        const keyword = name.trim().toLowerCase();
        filtered = filtered.filter((p) => p.name.toLowerCase().includes(keyword));
    }
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    if (!Number.isInteger(pageNum) || pageNum <= 0) {
        return res.status(400).json({ error: "page must be a positive integer." });
    }
    if (!Number.isInteger(limitNum) || limitNum <= 0) {
        return res.status(400).json({ error: "limit must be a positive integer." });
    }
    const totalItems = filtered.length;
    const totalPages = Math.ceil(totalItems / limitNum);
    const start = (pageNum - 1) * limitNum;
    const items = filtered.slice(start, start + limitNum);
    return res.json({
        page: pageNum,
        limit: limitNum,
        totalItems,
        totalPages,
        items,
    });
});
app.get("/products/:id", (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id)) {
        return res.status(400).json({ error: "id must be an integer." });
    }
    const product = products.find((p) => p.id === id);
    if (!product)
        return res.status(404).json({ error: "Product not found." });
    return res.json(product);
});
app.post("/products", (req, res) => {
    const errors = validateCreateProduct(req.body);
    if (errors.length) {
        return res.status(400).json({ errors });
    }
    const newProduct = {
        id: nextId++,
        name: req.body.name.trim(),
        price: req.body.price,
        ...(req.body.category !== undefined
            ? { category: req.body.category }
            : {}),
    };
    products.push(newProduct);
    return res.status(201).json(newProduct);
});
app.put("/products/:id", (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id)) {
        return res.status(400).json({ error: "id must be an integer." });
    }
    const index = findProductIndexById(id);
    if (index === -1) {
        return res.status(404).json({ error: "Product not found." });
    }
    const product = products[index];
    if ("name" in req.body) {
        product.name = req.body.name.trim();
    }
    if ("price" in req.body) {
        product.price = req.body.price;
    }
    if ("category" in req.body) {
        product.category = req.body.category;
    }
    return res.json(product);
});
app.delete("/products/:id", (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id)) {
        return res.status(400).json({ error: "id must be an integer." });
    }
    const index = findProductIndexById(id);
    if (index === -1) {
        return res.status(404).json({ error: "Product not found." });
    }
    const deleted = products.splice(index, 1)[0];
    return res.json({ message: "Deleted successfully.", deleted });
});
// ===== Start server =====
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
//# sourceMappingURL=index.js.map