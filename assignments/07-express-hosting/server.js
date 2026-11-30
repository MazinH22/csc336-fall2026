
import express from "express";

const app = express();

const port = process.env.PORT || 3000;

app.use(express.static("public"));

app.get("/about", (req, res) => {
    res.send("This is my Pokemon Stat Showdown project from Assignment 6, hosted using Express.");
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
