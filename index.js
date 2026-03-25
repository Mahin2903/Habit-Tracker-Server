const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();
const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.dppmf5f.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();
    const MyDB = client.db("TrackerDB");
    const mycoll = MyDB.collection("habits");

    app.post("/habits", async (req, res) => {
      const newHabit = req.body;
      const result = await mycoll.insertOne(newHabit);
      res.send(result);
    });
    app.patch("/habits/:id", async (req, res) => {
      const id = req.params.id;
      const updatedData = req.body;
      const filter = {_id: new ObjectId(id)};
      const updataHabit = {
        $set: updatedData
      }
      const result = await mycoll.updateOne(filter, updataHabit);
      res.send(result);
    });
    app.get("/habits", async (req, res) =>{
        const cursor = mycoll.find();
        const result = await cursor.toArray();
        res.send(result)
    })
    app.get("/habits/:id", async (req, res) =>{
        const id = req.params.id;
        const query = ({_id : new ObjectId(id)});
        const result = await mycoll.findOne(query);
        res.send(result);

    })
    app.delete("/habits/:id", async (req, res) =>{
        const id = req.params.id;
        const query = ({_id : new ObjectId(id)})
        const result = await mycoll.deleteOne(query);
        res.send(result);
    })

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );
  } finally {
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Simple CRUD server is running");
});

app.listen(port, () => {
  console.log(`Simple CRUD Server is Running ${port}`);
});
