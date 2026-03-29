const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();
const app = express();
const serverless = require("serverless-http");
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
    app.post("/habits/adopt/:id", async (req, res) => {
      const id = req.params.id;
      const { userEmail, userName } = req.body;

      const original = await mycoll.findOne({ _id: new ObjectId(id) });

      // ❌ Prevent duplicate adoption (bonus fix)
      const alreadyExists = await mycoll.findOne({
        userEmail,
        originalId: new ObjectId(id),
      });

      if (alreadyExists) {
        return res.status(400).send({ message: "Already added" });
      }

      const newHabit = {
        title: original.title,
        description: original.description,
        category: original.category,
        time: original.time,
        image: original.image,

        userEmail,
        userName,

        createdAt: new Date(),

        // ✅ ADD THIS (CRUCIAL)
        originalId: original._id,

        // reset fields
        streak: 0,
        completionHistory: [],
        lastCompletedDate: null,
      };

      const result = await mycoll.insertOne(newHabit);
      res.send(result);
    });
    app.patch("/habits/:id", async (req, res) => {
      const id = req.params.id;
      const updatedData = req.body;
      const filter = { _id: new ObjectId(id) };
      const updataHabit = {
        $set: updatedData,
      };
      const result = await mycoll.updateOne(filter, updataHabit);
      res.send(result);
    });
    // app.get("/habits", async (req, res) => {
    //   const cursor = mycoll.find();
    //   const result = await cursor.toArray();
    //   res.send(result);
    // });
    app.get("/habits/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await mycoll.findOne(query);
      res.send(result);
    });
    app.delete("/habits/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await mycoll.deleteOne(query);
      res.send(result);
    });
    app.get("/habits", async (req, res) => {
      const email = req.query.email;
      const query = {};
      if (email) {
        query.userEmail = email;
      }
      const cursor = mycoll.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });
    app.get("/recentHabits", async (req, res) => {
      const cursor = mycoll.find().sort({ createdAt: -1 }).limit(6);
      const result = await cursor.toArray();
      res.send(result);
    });

    // await client.db("admin").command({ ping: 1 });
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

// module.exports = serverless(app);