import { test } from "node:test";
import assert from "node:assert/strict";
import { centralSubsidy, estimate } from "../src/lib/solar";
import { phone, trackSchema } from "../src/lib/validation";
test("central assistance uses fractional slabs and caps at three kW",()=>{assert.equal(centralSubsidy(1.5),45000);assert.equal(centralSubsidy(2.5),69000);assert.equal(centralSubsidy(10),78000);});
test("roof size caps capacity and grid savings stay within the bill",()=>{const r=estimate({bill:1800,units:310,roof:150,tariff:7,system:"on-grid",home:true})!;assert.equal(r.kw,1.5);assert.equal(r.generation,180);assert.ok(r.annual<=21600);});
test("off-grid results exclude subsidy and payback",()=>{const r=estimate({bill:1800,units:310,roof:350,tariff:7,system:"off-grid",home:true})!;assert.equal(r.subsidy,0);assert.equal(r.payback,null);});
test("phone and reference input are validated",()=>{assert.equal(phone.parse("+91 96687 64030"),"9668764030");assert.equal(trackSchema.safeParse({reference:"AYA-123",phone:"9668764030"}).success,false);});
