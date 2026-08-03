import { useTranslation } from "react-i18next";
import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import LoadingSpinner from "../UI/loadingSpinner/LoadingSpinner";
import { ICustomersTable } from "../../../interfaces/Itable";
import EditCustomer from "../edit/editCustomer/EditCustomer";
import { api } from "../../../api/apiClient";

function CustomerEdit() {
  const { t } = useTranslation();
  const { userId } = useParams();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState<ICustomersTable | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomerById = useCallback(async () => {
    if (!userId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.get<ICustomersTable>(`/api/users/${userId}`);
      setCustomer(data);
    } catch (error) {
      setError(error instanceof Error ? error.message : t("unknownError"));
    } finally {
      setIsLoading(false);
    }
  }, [userId, t]);

  useEffect(() => {
    fetchCustomerById();
  }, [fetchCustomerById]);

  const handleSubmit = async (updatedCustomer: ICustomersTable) => {
    setIsLoading(true);
    try {
      await api.put(`/api/users/${userId}`, updatedCustomer);
      navigate("/customers");
    } catch (error) {
      setError(error instanceof Error ? error.message : t("unknownError"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/customers");
  };

  return (
    <section className="edit-product-container">
      <h2 className="title">{t("editCustomer")}</h2>
      
      {isLoading && <LoadingSpinner />}
      
      {error && (
        <div className="error-message">
          <p>{error}</p>
          <button onClick={fetchCustomerById}>{t("tryAgain")}</button>
        </div>
      )}
      
      {!isLoading && !error && customer && (
        <EditCustomer 
          customer={customer} 
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={isLoading}
        />
      )}
    </section>
  );
}

export default CustomerEdit;