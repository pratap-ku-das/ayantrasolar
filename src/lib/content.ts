import "server-only";
import { connection } from "next/server";
import { db } from "./db";
export async function publicContent(kind:string) {
  await connection();
  try{return await db().content.findMany({where:{kind,published:true},orderBy:{updatedAt:"desc"},take:40});}
  catch{return [];}
}
