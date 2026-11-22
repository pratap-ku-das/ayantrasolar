import "dotenv/config";
import { Role } from "@prisma/client";
import { z } from "zod";
import { hashPassword } from "../src/lib/password";
import { createPrismaClient } from "../src/lib/prisma-client";
async function main() {
 const email=z.email().parse(process.argv[2]).toLowerCase();
 const role=z.enum(Role).parse(process.argv[3]||"ADMIN");
 const password=z.string().min(14).max(200).parse(process.env.AYANTRA_STAFF_PASSWORD);
 const passwordHash=hashPassword(password);
 const client=createPrismaClient();
 try {
   await client.staff.create({data:{email,name:email.split("@")[0],passwordHash,role}});
   console.log("Staff account created.");
 }finally{await client.$disconnect();}
}
void main().catch(()=>{console.error("Could not create the account. Check the email, role, password length and database connection.");process.exitCode=1;});
