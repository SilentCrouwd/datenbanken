import { createClient } from "@supabase/supabase-js";
import Dotenv from "dotenv";
import type { Database } from "./db.types.js";
import * as mongoose from "mongoose";
import logger from "../logging/logging.service.js";

Dotenv.config();
const supabaseUrl = "https://wkhjrgwkxyuxhiophplw.supabase.co";

const supabaseKey = process.env.SUPABASE_KEY ?? "";

export const supabase = createClient<Database>(supabaseUrl, supabaseKey);

async function connectMongoDb() {
  await mongoose.connect(process.env.MONGODB_URI ?? "", {
    dbName: "Modul-6",
  });
}

connectMongoDb()
  .then(() => {
    logger.info("Mit Mongo_DB verbunden");
  })
  .catch((error) => {
    logger.error("Konnte nicht mit Mongo_DB verbinden", error);
  });
