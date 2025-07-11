const WooCommerceRestApi = require("@woocommerce/woocommerce-rest-api").default;

export const WOOCOMMERCE_API = new WooCommerceRestApi({
  url: process.env.EXPO_PUBLIC_API_BASE_URL,
  consumerKey: "ck_e5e5247819f6a7d747f036c71f9a08df3b215ec4",
  consumerSecret: "cs_60553e7d32a73b5a312337ae102f4e5db46a354f",
  version: "wc/v3"
});