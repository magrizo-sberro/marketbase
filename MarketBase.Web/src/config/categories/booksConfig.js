// This configuration object defines the structure and validation rules for the Books category form.

const BOOK_GENRES = ["רומן", "מתח ופעולה", "מדע בדיוני ופנטזיה", "עיון והדרכה", 
  "ביוגרפיה", "ילדים ונוער", "שירה", "ספרי לימוד", "בישול ותזונה", "דת ויהדות", 
  "פסיכולוגיה ונפש", "כלכלה ועסקים", "היסטוריה", "קומיקס", "אחר"];

const BOOK_LANGUAGES = ["עברית", "אנגלית", "רוסית", "ערבית", "צרפתית", "ספרדית", "אחר"];

const booksConfig = {
  categoryKey: "books",
  titlePlaceholder: "החטא ועונשו במהדורה חדשה",
  descriptionPlaceholder: "מצב הספר, מהדורה, אם יש הקדשות, דפים קרועים וכו'…",
  pricePlaceholder: {
    placeholder: "80",
    min: 0,
    step: 10,
  },

  fields: [
    {
      name: "author",
      label: "שם המחבר",
      htmlType: "text",
      valueType: "string",
      required: true,
      placeholder: "דוסטויבסקי",
      isFilter: true,
      showInPreview: true,
    },
    {
      name: "genre",
      label: "ז'אנר",
      htmlType: "select",
      options: BOOK_GENRES,
      valueType: "string",
      required: true,
      isFilter: true,
      showInPreview: true,
    },
    {
      name: "language",
      label: "שפה",
      htmlType: "select",
      options: BOOK_LANGUAGES,
      valueType: "string",
      required: true,
      isFilter: true,
      showInPreview: true,
    },
    {
      name: "series",
      label: "סדרה",
      htmlType: "text",
      valueType: "string",
      requiredIfFilled: "volume",
      placeholder: "הארי פוטר",
    },
    {
      name: "volume",
      label: "כרך",
      htmlType: "number",
      valueType: "int",
      requiredIfFilled: "series",
      placeholder: "1",
      min: 1,
      step: 1,
    },
    {
      name: "pages",
      label: "מספר עמודים",
      htmlType: "number",
      valueType: "int",
      required: true,
      placeholder: "350",
      min: 1,
      step: 1,
    },
  ],
};

export default booksConfig;
