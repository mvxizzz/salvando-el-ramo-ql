import { rutaCon } from "../../src/lib/url";
test("antepone base sin barras dobles", () => {
  expect(rutaCon("/salvando-el-ramo-ql/", "/sql/1")).toBe("/salvando-el-ramo-ql/sql/1");
  expect(rutaCon("/salvando-el-ramo-ql", "sql/1")).toBe("/salvando-el-ramo-ql/sql/1");
  expect(rutaCon("/", "/")).toBe("/");
});
