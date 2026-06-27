import type { Product } from "../api/client";

export type RootTabParamList = {
  Home: undefined;
  Scan: undefined;
  Add: { product?: Product } | undefined;
  Photo: { mealId?: string; mealName?: string } | undefined;
};
