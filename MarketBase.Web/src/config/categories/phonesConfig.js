
// This configuration object defines the structure and validation rules for the Phones category form.

const PHONE_BRANDS = ["Apple", "Samsung", "Xiaomi", "OnePlus", "Google Pixel", 
  "Realme", "Oppo", "Nokia", "Sony", "Nothing", "אחר"];

const PHONE_STORAGE_OPTIONS_GB = [32, 64, 128, 256, 512, 1024];

const phonesConfig = {
  categoryKey: "phones",
  titlePlaceholder: "iPhone 14 Pro בנפח 256GB",
  descriptionPlaceholder: "מצב מסך, סוללה, אם היה תיקון, אחריות, אביזרים מצורפים…",
  pricePlaceholder: {
    placeholder: "1800",
    min: 0,
    step: 50,
  },

  fields: [
    {
      name: "brand",
      label: "מותג",
      htmlType: "select",
      options: PHONE_BRANDS,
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
      placeholder: "iPhone 14 / Galaxy S23",
      isFilter: true,
      showInPreview: true,
    },
    {
      name: "storageGb",
      label: "אחסון (GB)",
      htmlType: "select",
      options: PHONE_STORAGE_OPTIONS_GB,
      valueType: "int",
      required: true,
      defaultValue: 128,
      isFilter: true,
      showInPreview: true,
    },
  ],
};

export default phonesConfig;
