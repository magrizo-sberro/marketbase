import { formatWarranty } from "../../utils/formatUtils";

// This configuration object defines the structure and validation rules for the Electronics category form.

const ELECTRONICS_PRODUCT_TYPES = ["מקרר", "מכונת כביסה", "מייבש כביסה", "מדיח כלים", 
  "תנור אפייה", "כיריים", "מיקרוגל", "טלוויזיה", "שואב אבק", "מגהץ", "מזגן", 
  "מאוורר", "מפזר חום", "מיקסר", "מעבד מזון","מכונת קפה", "אחר"];

const ELECTRONICS_BRANDS = ["Samsung", "LG", "Bosch", "Dyson", "Shark", "Ninja",
  "Electra", "Tornado", "Tadiran", "Sony", "Philips", "Xiaomi", "Haier", "Beko", 
  "Constructa", "AEG", "Siemens", "Sauter", "Delonghi", "Nespresso", "Hisense", "אחר"];


const PURCHASE_YEARS_RANGE = 25;
const CURRENT_YEAR = new Date().getFullYear();
const ELECTRONICS_PURCHASE_YEARS = Array.from({ length: PURCHASE_YEARS_RANGE }, (_, i) => CURRENT_YEAR - i);

const electronicsConfig = {
  categoryKey: "electronics",
  titlePlaceholder: "מכונת כביסה של בוש",
  descriptionPlaceholder: "מצב המכשיר, האם יש תקלות, האם כולל אחריות...",
  pricePlaceholder: {
    placeholder: "900",
    min: 0,
    step: 50,
  },

  fields: [
    {
      name: "productType",
      label: "סוג",
      htmlType: "select",
      options: ELECTRONICS_PRODUCT_TYPES,
      valueType: "string",
      required: true,
      isFilter: true,
      showInPreview: true,
    },
    {
      name: "brand",
      label: "מותג",
      htmlType: "select",
      options: ELECTRONICS_BRANDS,
      valueType: "string",
      required: true,
      isFilter: true,
      showInPreview: true,
    },
    {
      name: "model",
      label: "דגם",
      htmlType: "text",
      valueType: "string",
      required: true,
      isFilter: true,
      showInPreview: true,
    },
    {
      name: "purchaseYear",
      label: "שנת קנייה",
      htmlType: "select",
      options: ELECTRONICS_PURCHASE_YEARS,
      valueType: "int",
      required: true,
      defaultValue: 2022,
      isFilter: true,
      showInPreview: true,
    },
    {
      name: "warrantyMonths",
      label: "אחריות (חודשים)",
      htmlType: "number",
      valueType: "int",
      placeholder: "0 / 12 / 24",
      min: 0,
      step: 1,
      showInPreview: true,
      formatPreview: formatWarranty,
    },
  ],
};

export default electronicsConfig;
