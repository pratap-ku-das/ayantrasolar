import "server-only";
import { db } from "./db";
export async function publicContent(kind:string) {
  try{return await db().content.findMany({where:{kind,published:true},orderBy:{updatedAt:"desc"},take:40});}
  catch{return [];}
}
