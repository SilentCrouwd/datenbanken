import express, { type Request, type Response } from "express";

import router from "./routes/router.js";

const app = express();
const port = 3000;
app.use(express.json());
app.use("/api", router);


app.get("/", (req: Request, res: Response) => {
  res.send("Hallo");
});

app.listen(port, () => {
  console.log(`Server is running on port:${port}`);
});


