import { useTranslation } from "react-i18next";
import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import LoadingSpinner from "../UI/loadingSpinner/LoadingSpinner";
import EditProduct from "../edit/editProduct/EditProduct";
import { IProductTable } from "../../../interfaces/Itable";
import { api } from "../../../api/apiClient";

function NominalOptionEdit() {
  const { t } = useTranslation();
  const { nominalId } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState<IProductTable | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProductById = useCallback(async () => {
    if (!nominalId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.get<IProductTable>(`/api/products/${nominalId}`);
      setProduct(data);
    } catch (error) {
      setError(error instanceof Error ? error.message : t("unknownError"));
    } finally {
      setIsLoading(false);
    }
  }, [nominalId, t]);

  useEffect(() => {
    fetchProductById();
  }, [fetchProductById]);

  const handleSubmit = async (updatedProduct: IProductTable) => {
    setIsLoading(true);
    try {
      await api.put(`/api/products/${nominalId}`, updatedProduct);
      navigate("/products");
    } catch (error) {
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