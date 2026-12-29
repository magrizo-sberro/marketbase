import { useState, useEffect } from "react";
import { getCategories } from "../../services/categoriesService";

/*
 * This hook fetches and manages the list of available categories.
 * It handles the loading state and errors during the fetch process.
 */
const useCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // This effect runs once on mount to fetch the data.
  useEffect(() => {
    // This function performs the async data fetching.
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getCategories();
        setCategories(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Returns the list of categories, loading status, and any errors encountered.
  return { categories, loading, error };
};

export default useCategories;
