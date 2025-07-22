import { useTranslation } from "react-i18next";
import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import LoadingSpinner from "../UI/loadingSpinner/LoadingSpinner";
import EditProduct from "../edit/editProduct/EditProduct";
import { IProductTable } from "../../../interfaces/Itable";

const API_URL = "http://localhost:8005/api/products";

function NominalOptionEdit() {
  const { t } = useTranslation();
  const { nominalId } = useParams();
  const navigate = useNavigate();
  
  const [product, setProduct] = useState<IProductTable | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProductById = useCallback(async () => {
    if (!nominalId) return;
    
    const accessToken = localStorage.getItem("jwt_token");
    if (!accessToken) {
      setError(t("noAccessToken"));
      return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_URL}/${nominalId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`${t("failedToFetchProduct")}: ${response.status}`);
      }

      const responseData = await response.json();
      console.log("Fetched product:", responseData);
      if (responseData.success && responseData.data) {
        setProduct(responseData.data);
      } else {
        throw new Error(responseData.message || t("invalidResponseFormat"));
      }
    } catch (error) {
      console.error("Error fetching product:", error);
      setError(error instanceof Error ? error.message : t("unknownError"));
    } finally {
      setIsLoading(false);
    }
  }, [nominalId, t]);

  useEffect(() => {
    fetchProductById();
  }, [fetchProductById]);

  const handleSubmit = async (updatedProduct: IProductTable) => {
    const accessToken = localStorage.getItem("jwt_token");
    if (!accessToken) {
      setError(t("noAccessToken"));
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await fetch(`${API_URL}/${nominalId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(updatedProduct),
      });

      if (!response.ok) {
        throw new Error(`${t("failedToUpdateProduct")}: ${response.status}`);
      }

      const responseData = await response.json();
      
      if (responseData.success) {
        // Show success message or notification
        navigate("/products"); // Navigate to products list after successful update
      } else {
        throw new Error(responseData.message || t("invalidResponseFormat"));
      }
    } catch (error) {
      console.error("Error updating product:", error);
      setError(error instanceof Error ? error.message : t("unknownError"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/products");
  };

  return (
    <section className="edit-product-container">
      <h2 className="title">{t("editNominalOption")}</h2>
      
      {isLoading && <LoadingSpinner />}
      
      {error && (
        <div className="error-message">
          <p>{error}</p>
          <button onClick={fetchProductById}>{t("tryAgain")}</button>
        </div>
      )}
      
      {!isLoading && !error && product && (
        <EditProduct 
          product={product} 
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={isLoading}
        />
      )}
    </section>
  );
}

export default NominalOptionEdit;