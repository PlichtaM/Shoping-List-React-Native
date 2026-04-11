const express = require("express");
const cors = require("cors");
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

let shoppingList = [
  { id: "1", name: "Mleko", amount: "2", unit: "l", isBought: false },
  { id: "2", name: "Chleb", amount: "1", unit: "szt", isBought: true },
];

let archives = [
  {
    id: "a1",
    date: "10.04.2026, 14:30:00",
    items: [
      { name: "Jajka", amount: "10", unit: "szt" },
      { name: "Masło", amount: "1", unit: "szt" },
      { name: "Pomidory", amount: "0.5", unit: "kg" },
    ],
  },
  {
    id: "a2",
    date: "05.04.2026, 09:15:00",
    items: [
      { name: "Kawa", amount: "1", unit: "op" },
      { name: "Cukier", amount: "1", unit: "kg" },
    ],
  },
];

let templates = [
  {
    id: "t1",
    name: "Podstawowe",
    items: [
      { name: "Chleb", amount: "1" },
      { name: "Mleko", amount: "2" },
    ],
  },
  {
    id: "t2",
    name: "Siłownia",
    items: [
      { name: "Woda", amount: "1.5" },
      { name: "Banan", amount: "3" },
    ],
  },
];

app.get("/items", (req, res) => res.json(shoppingList));

app.post("/items", (req, res) => {
  const newItem = {
    id: Date.now().toString(),
    name: req.body.name,
    amount: req.body.amount || "1",
    unit: req.body.unit || "szt",
    isBought: false,
  };
  shoppingList.push(newItem);
  res.status(201).json(newItem);
});

app.delete("/items/:id", (req, res) => {
  shoppingList = shoppingList.filter((item) => item.id !== req.params.id);
  res.status(204).send();
});

app.patch("/items/:id", (req, res) => {
  const { id } = req.params;
  const item = shoppingList.find((i) => i.id === id);

  if (item) {
    item.isBought = !item.isBought;
    res.json(item);
  } else {
    res.status(404).json({ message: "Nie znaleziono produktu" });
  }
});

app.delete("/items-all", (req, res) => {
  shoppingList = [];
  res.status(204).send();
});

app.post("/archive", (req, res) => {
  if (shoppingList.length === 0)
    return res.status(400).json({ message: "Lista jest pusta" });

  const archivedList = {
    id: Date.now().toString(),
    date: new Date().toLocaleString("pl-PL"),
    items: [...shoppingList],
  };

  archives.push(archivedList);
  shoppingList = [];
  res.status(201).json(archivedList);
});

app.get("/archives", (req, res) => {
  res.json(archives);
});

app.delete("/archives-all", (req, res) => {
  archives = [];
  res.status(204).send();
});

app.get("/templates", (req, res) => res.json(templates));

app.post("/templates/apply/:id", (req, res) => {
  const template = templates.find((t) => t.id === req.params.id);
  if (template) {
    const newItems = template.items.map((i) => ({
      id: Math.random().toString(36).substr(2, 9),
      name: i.name,
      amount: i.amount,
      unit: i.unit || "szt",
      isBought: false,
    }));
    shoppingList.push(...newItems);
    res.json(shoppingList);
  } else {
    res.status(404).send();
  }
});

app.post("/templates", (req, res) => {
  const { name } = req.body;
  if (!name || shoppingList.length === 0) {
    return res.status(400).json({ message: "Brak nazwy lub lista jest pusta" });
  }
  const newTemplate = {
    id: Date.now().toString(),
    name: name,
    items: shoppingList.map((item) => ({
      name: item.name,
      amount: item.amount,
      unit: item.unit,
    })),
  };
  templates.push(newTemplate);
  res.status(201).json(newTemplate);
});
app.delete("/items/:id", (req, res) => {
  shoppingList = shoppingList.filter((item) => item.id !== req.params.id);
  res.status(204).send();
});

app.delete("/items-all", (req, res) => {
  shoppingList = [];
  res.status(204).send();
});

app.post("/archive", (req, res) => {
  if (shoppingList.length === 0)
    return res.status(400).json({ message: "Lista jest pusta" });

  const archivedList = {
    id: Date.now().toString(),
    date: new Date().toLocaleString("pl-PL"),
    items: [...shoppingList],
  };

  archives.push(archivedList);
  shoppingList = []; 
  res.status(201).json(archivedList);
});

app.get("/archives", (req, res) => {
  res.json(archives);
});

app.patch("/items/:id", (req, res) => {
  const { id } = req.params;
  const item = shoppingList.find((i) => i.id === id);

  if (item) {
    item.isBought = !item.isBought;
    res.json(item);
  } else {
    res.status(404).json({ message: "Nie znaleziono produktu" });
  }
});

app.listen(PORT, () => console.log(`Backend działa na porcie ${PORT}`));
