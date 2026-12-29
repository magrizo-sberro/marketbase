import { formatNumber } from "../../utils/formatUtils";

// This configuration object defines the structure and validation rules for the Cars category form.

const YEAR_START = 2000;
const END_YEAR = new Date().getFullYear();

// This constant defines the selectable car years list (oldest first).
const CAR_YEARS = Array.from({ length: END_YEAR - YEAR_START + 1 }, (_, i) => YEAR_START + i);


const CAR_MANUFACTURERS = ["Toyota", "Hyundai", "Kia", "Skoda", "Mazda", "Mitsubishi", 
  "Suzuki", "Nissan", "Seat", "Volkswagen", "Chevrolet", "Peugeot", "Renault", "Citroen",
  "Honda", "Subaru", "Audi", "BMW", "Mercedes", "Tesla", "BYD", "Geely", "Chery", "MG", "אחר"];

const GEARBOX_TYPES = ["אוטומטי", "ידני", "רובוטי", "חשמלי", "אחר"];
const OWNERSHIP_HANDS = [1, 2, 3, 4, 5, 6, 7];


const carsConfig = {
  categoryKey: "cars",
  titlePlaceholder: "סקודה קאמיק 2021 במצב מצוין",
  descriptionPlaceholder: "פרטים נוספים על הרכב: טיפולים, תאונות, טסט, תוספות...",
  pricePlaceholder: {
    placeholder: "45000",
    min: 0,
    step: 100,
  },
  fields: [
    {
      name: "manufacturer",
      label: "יצרן",
      htmlType: "select",
      options: CAR_MANUFACTURERS,
      valueType: "string",
      required: true,
      isFilter: true,
    },
    {
      name: "model",
      label: "דגם",
      htmlType: "text",
      valueType: "string",
      required: true,
      placeholder: "Kamiq / i20 / Sportage",
      isFilter: true,
    },
    {
      name: "year",
      label: "שנה",
      htmlType: "select",
      options: CAR_YEARS,
      valueType: "int",
      required: true,
      defaultValue: 2020,
      isFilter: true,
      showInPreview: true,
    },
    {
      name: "mileage",
      label: 'ק"מ',
      htmlType: "number",
      valueType: "int",
      required: true,
      defaultValue: 0,
      placeholder: "85000",
      min: 0,
      step: 1,
      isFilter: true,
      filterType: "range",
      showInPreview: true,
      formatPreview: formatNumber,
    },
    {
      name: "gearboxType",
      label: "גיר",
      htmlType: "select",
      options: GEARBOX_TYPES,
      valueType: "string",
      required: true,
      isFilter: true,
      showInPreview: true,
    },
    {
      name: "ownershipNumber",
      label: "יד",
      htmlType: "select",
      options: OWNERSHIP_HANDS,
      valueType: "int",
      required: true,
      defaultValue: 1,
      showInPreview: true,
    },
  ],
};

export default carsConfig;
