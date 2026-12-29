// This configuration object defines the structure and validation rules for the Furniture category form.

const FURNITURE_TYPES = ["ספה", "כורסא", "מיטה זוגית", "מיטת יחיד/נוער", "מזרן", 
  "ארון בגדים", "שידה", "שולחן אוכל", "כיסאות", "שולחן סלון", "מזנון", 
  "שולחן כתיבה", "ספרייה/כוורת", "ארונות אמבטיה", "ריהוט גן", "אחר"];

const FURNITURE_COLORS = ["לבן", "שחור", "אפור", "חום", "בז'", "כחול", "ירוק", 
  "אדום", "צהוב", "צבעוני", "שקוף", "בורדו", "אחר"];


const furnitureConfig = {
  categoryKey: "furniture",
  titlePlaceholder: "ספת עור זוגית במצב מעולה",
  descriptionPlaceholder: "מצב הרהיט, מידות, אם יש בלאי, מאיזה בית (עישון/חיות), סיבת מכירה…",
  pricePlaceholder: {
    placeholder: "600",
    min: 0,
    step: 50,
  },

  fields: [
    {
      name: "furnitureType",
      label: "סוג רהיט",
      htmlType: "select",
      options: FURNITURE_TYPES,
      valueType: "string",
      required: true,
      isFilter: true,
      showInPreview: true,
    },
    {
      name: "color",
      label: "צבע",
      htmlType: "select",
      options: FURNITURE_COLORS,
      valueType: "string",
      required: true,
      isFilter: true,
      showInPreview: true,
    },
    {
      name: "dimensions",
      label: "מידות",
      htmlType: "textarea",
      valueType: "string",
      required: true,
      placeholder: 'רוחב 200 ס"מ, עומק 90 ס"מ, גובה 80 ס"מ',
    },
  ],
};

export default furnitureConfig;