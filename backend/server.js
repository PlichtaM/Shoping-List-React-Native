const express = require("express");
const cors = require("cors");
const db = require("./db");
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// --- ITEMS ---

app.get("/items", (req, res) => {
  const items = db.prepare("SELECT * FROM items").all();
  res.json(items.map(row => ({ ...row, isBought: row.isBought === 1 })));
});

app.post("/items", (req, res) => {
  const newItem = {
    id: Date.now().toString(),
    name: req.body.name,
    amount: req.body.amount || "1",
    unit: req.body.unit || "szt",
    isBought: 0,
  };
  db.prepare("INSERT INTO items (id, name, amount, unit, isBought) VALUES (?, ?, ?, ?, ?)").run(
    newItem.id, newItem.name, newItem.amount, newItem.unit, newItem.isBought
  );
  res.status(201).json({ ...newItem, isBought: false });
});

app.patch("/items/:id", (req, res) => {
  const item = db.prepare("SELECT * FROM items WHERE id = ?").get(req.params.id);

  if (!item) {
    return res.status(404).json({ message: "Nie znaleziono produktu" });
  }

  if (req.body && req.body.amount !== undefined) {
    db.prepare("UPDATE items SET amount = ? WHERE id = ?").run(req.body.amount, item.id);
    res.json({ ...item, amount: req.body.amount, isBought: item.isBought === 1 });
  } else {
    const newBought = item.isBought === 1 ? 0 : 1;
    db.prepare("UPDATE items SET isBought = ? WHERE id = ?").run(newBought, item.id);
    res.json({ ...item, isBought: newBought === 1 });
  }
});

app.delete("/items/:id", (req, res) => {
  db.prepare("DELETE FROM items WHERE id = ?").run(req.params.id);
  res.status(204).send();
});

app.delete("/items-all", (req, res) => {
  db.prepare("DELETE FROM items").run();
  res.status(204).send();
});

// --- ARCHIVES ---

app.post("/archive", (req, res) => {
  const items = db.prepare("SELECT * FROM items").all();
  if (items.length === 0) {
    return res.status(400).json({ message: "Lista jest pusta" });
  }

  const archiveId = Date.now().toString();
  const date = new Date().toLocaleString("pl-PL");

  const insertArchive = db.prepare("INSERT INTO archives (id, date) VALUES (?, ?)");
  const insertItem = db.prepare("INSERT INTO archive_items (archive_id, name, amount, unit) VALUES (?, ?, ?, ?)");

  db.transaction(() => {
    insertArchive.run(archiveId, date);
    for (const item of items) {
      insertItem.run(archiveId, item.name, item.amount, item.unit);
    }
    db.prepare("DELETE FROM items").run();
  })();

  const archiveItems = db.prepare("SELECT name, amount, unit FROM archive_items WHERE archive_id = ?").all(archiveId);
  res.status(201).json({ id: archiveId, date, items: archiveItems });
});

app.get("/archives", (req, res) => {
  const archives = db.prepare("SELECT * FROM archives ORDER BY rowid DESC").all();
  const result = archives.map(archive => ({
    ...archive,
    items: db.prepare("SELECT name, amount, unit FROM archive_items WHERE archive_id = ?").all(archive.id),
  }));
  res.json(result);
});

app.delete("/archives/:id", (req, res) => {
  db.prepare("DELETE FROM archives WHERE id = ?").run(req.params.id);
  res.status(204).send();
});

app.delete("/archives-all", (req, res) => {
  db.prepare("DELETE FROM archives").run();
  res.status(204).send();
});

// --- TEMPLATES ---

app.get("/templates", (req, res) => {
  const templates = db.prepare("SELECT * FROM templates").all();
  const result = templates.map(template => ({
    ...template,
    items: db.prepare("SELECT name, amount, unit FROM template_items WHERE template_id = ?").all(template.id),
  }));
  res.json(result);
});

app.post("/templates", (req, res) => {
  const { name } = req.body;
  const items = db.prepare("SELECT * FROM items").all();
  if (!name || items.length === 0) {
    return res.status(400).json({ message: "Brak nazwy lub lista jest pusta" });
  }

  const templateId = Date.now().toString();
  const insertTemplate = db.prepare("INSERT INTO templates (id, name) VALUES (?, ?)");
  const insertItem = db.prepare("INSERT INTO template_items (template_id, name, amount, unit) VALUES (?, ?, ?, ?)");

  db.transaction(() => {
    insertTemplate.run(templateId, name);
    for (const item of items) {
      insertItem.run(templateId, item.name, item.amount, item.unit || "szt");
    }
  })();

  const templateItems = db.prepare("SELECT name, amount, unit FROM template_items WHERE template_id = ?").all(templateId);
  res.status(201).json({ id: templateId, name, items: templateItems });
});

app.post("/templates/apply/:id", (req, res) => {
  const templateItems = db.prepare("SELECT * FROM template_items WHERE template_id = ?").all(req.params.id);
  if (templateItems.length === 0) {
    const templateExists = db.prepare("SELECT id FROM templates WHERE id = ?").get(req.params.id);
    if (!templateExists) return res.status(404).send();
  }

  const insertItem = db.prepare("INSERT INTO items (id, name, amount, unit, isBought) VALUES (?, ?, ?, ?, 0)");
  db.transaction(() => {
    for (const item of templateItems) {
      insertItem.run(Math.random().toString(36).substring(2, 11), item.name, item.amount, item.unit || "szt");
    }
  })();

  const allItems = db.prepare("SELECT * FROM items").all();
  res.json(allItems.map(row => ({ ...row, isBought: row.isBought === 1 })));
});

app.patch("/templates/:id", (req, res) => {
  const template = db.prepare("SELECT * FROM templates WHERE id = ?").get(req.params.id);
  if (!template) {
    return res.status(404).json({ message: "Nie znaleziono szablonu" });
  }
  if (req.body.name) {
    db.prepare("UPDATE templates SET name = ? WHERE id = ?").run(req.body.name, template.id);
  }
  const updated = db.prepare("SELECT * FROM templates WHERE id = ?").get(template.id);
  const items = db.prepare("SELECT name, amount, unit FROM template_items WHERE template_id = ?").all(template.id);
  res.json({ ...updated, items });
});

app.delete("/templates/:id", (req, res) => {
  db.prepare("DELETE FROM templates WHERE id = ?").run(req.params.id);
  res.status(204).send();
});

app.listen(PORT, () => console.log(`Backend działa na porcie ${PORT}`));
