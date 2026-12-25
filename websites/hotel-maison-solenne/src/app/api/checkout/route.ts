import { checkout } from "@/server/checkout";
import { jsonRoute } from "@/server/http";

export const POST = jsonRoute(checkout);
