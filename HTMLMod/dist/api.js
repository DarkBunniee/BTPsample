// api.js
// Axios instance for the NORTHWIND OData V4 service routed via xs-app.json
// Route in xs-app.json:
// {
//   "source": "^/northwind/(.*)$",
//   "target": "/$1",
//   "destination": "NORTHWIND"
// }

import axios from "axios";

// All requests go through the BTP App Router → Destination
// const instance = axios.create({
//   baseURL: "/northwind",
//   timeout: 60000,
//   headers: {
//     Accept: "application/json"
//   }
// });

// Optional: simple response normalization for OData V4
instance.interceptors.response.use(
  (res) => res.data, // most OData V4 endpoints return { value: [...] } or the entity
  (err) => {
    // bubble up a readable error
    const msg =
      err?.response?.data?.error?.message ||
      err?.response?.statusText ||
      err?.message ||
      "Request failed";
    return Promise.reject(new Error(msg));
  }
);

// Helper for OData GET with query params
export function odataGet(path, params = {}) {
  // path example: "/Products", "/Orders(10248)", "/Products?$top=10"
  // Prefer params for $select/$filter/$top etc.
  return instance.get(path, { params });
}

// Convenience wrappers
export const Northwind = {
  products: (params) => odataGet("/Products", params),
  product: (id) => odataGet(`/Products(${id})`),
  orders: (params) => odataGet("/Orders", params),
  order: (id) => odataGet(`/Orders(${id})`),
  categories: (params) => odataGet("/Categories", params)
};

export default instance;

/*
Usage examples:

import { Northwind, odataGet } from "./api.js";

// Top 10 products
const prods = await Northwind.products({ $top: 10 });

// Orders with select
const ords = await Northwind.orders({ $top: 10, $select: "OrderID,CustomerID,OrderDate" });

// Direct path with raw query string:
const inv = await odataGet("/Invoices", { $top: 5 });
*/


const isLocal = location.hostname === "localhost";
const instance = axios.create({
  baseURL: isLocal
    ? "https://services.odata.org/v4/northwind/northwind.svc"
    : "/northwind",
  headers: { Accept: "application/json" },
  timeout: 60000
});
