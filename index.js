import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { MongoClient } from "mongodb";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 8000;

const client = new MongoClient(process.env.MONGODB_URI);

export async function connectToMongoDB() {
  try {
    await client.connect();

    console.log("MongoDB Connected Successfully!");

    return client.db("MCW_VAULT");
  } catch (error) {
    console.log(error);
  }
}

const db = await connectToMongoDB();
const productsCollection = db.collection("products");

app.get("/", (req, res) => {
  res.send("Hello World");
});
app.get("/products", async (req, res) => {
    const data= await productsCollection.find().toArray()
    res.send(data)
 });   

 app.post('/addproduct',async(req,res)=>{
    const data=req.body
    const add=await productsCollection.insertOne(data) 
    res.send(add)
 })
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
