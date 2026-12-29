// This configuration object defines the structure and validation rules for the Computers category form.

const COMPUTER_BRANDS = ["Apple", "Dell", "Lenovo", "HP", "Asus", "Acer", "Microsoft",
  "MSI", "Samsung", "LG", "אחר"];

const CPU_OPTIONS = ["Intel Core i3", "Intel Core i5", "Intel Core i7", "Intel Core i9", "Apple M1",
  "Apple M2", "Apple M3", "Apple M4", "AMD Ryzen 3", "AMD Ryzen 5", "AMD Ryzen 7", "AMD Ryzen 9",
  "Intel Celeron/Pentium", "אחר"];

const RAM_OPTIONS_GB = [4, 8, 16, 32, 64, 128];
const STORAGE_OPTIONS_GB = [256, 512, 1000, 2000, 4000];

const computersConfig = {
  categoryKey: "computers",
  titlePlaceholder: "לפטופ של Lenovo",
  descriptionPlaceholder: "מצב סוללה, שימוש, תיקונים אם היו, כרטיס מסך…",
  pricePlaceholder: {
    placeholder: "2500",
    min: 0,
    step: 50,
  },

  fields: [
    {
      name: "brand",
      label: "מותג",
      htmlType: "select",
      options: COMPUTER_BRANDS,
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
      placeholder: "ThinkPad E15",
      isFilter: true,
    },
    {
      name: "cpu",
      label: "מעבד",
      htmlType: "select",
      options: CPU_OPTIONS,
      valueType: "string",
      required: true,
      isFilter: true,
      showInPreview: true,
    },
    {
      name: "ramGb",
      label: "זיכרון RAM (GB)",
      htmlType: "select",
      options: RAM_OPTIONS_GB,
      valueType: "int",
      required: true,
      nullable: false,
      defaultValue: 8,
      isFilter: true,
      showInPreview: true,
    },
    {
      name: "storageGb",
      label: "אחסון (GB)",
      htmlType: "select",
      options: STORAGE_OPTIONS_GB,
      valueType: "int",
      nullable: false,
      defaultValue: 256,
      isFilter: true,
      showInPreview: true,
    },
  ],
};

export default computersConfig;
