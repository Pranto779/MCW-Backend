import dns from 'node:dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { MongoClient, ObjectId } from "mongodb";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 8000;

const client = new MongoClient(process.env.MONGODB_URI, {
  maxPoolSize: 10,
  minPoolSize: 1,
  serverSelectionTimeoutMS: 10000,
  connectTimeoutMS: 10000,
});

export async function connectToMongoDB() {
  try {
    await client.connect();

    console.log("MongoDB Connected Successfully!");

    return client.db("MCW_VAULT");
  } catch (error) {
    console.error("MongoDB Connection Error:", error);
    throw error;
  }
}

const db = await connectToMongoDB();
const productsCollection = db.collection("products");

app.get("/", (req, res) => {
  res.send("Hello World");
});

// http://localhost:8000/products
app.get("/products", async (req, res) => {
  const data = await productsCollection
    .find()
    .sort({ _id: -1 })
    .toArray();

  res.send(data);
});

// http://localhost:8000/addproduct
app.post("/products", async (req, res) => {
  const data = req.body;
  const result = await productsCollection.insertOne(data);
  res.send(result);
});

app.put("/products/:id", async (req, res) => {
  const id = req.params.id;
  const data = req.body;

  const result = await productsCollection.updateOne(
    { _id: new ObjectId(id) },
    { $set: data }
  );

  res.send(result);
});

app.delete("/products/:id", async (req, res) => {
  const id = req.params.id;

  const result = await productsCollection.deleteOne({
    _id: new ObjectId(id),
  });

  res.send(result);
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

export default app;