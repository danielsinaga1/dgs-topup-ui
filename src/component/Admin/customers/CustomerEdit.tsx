import { useTranslation } from "react-i18next";
import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import LoadingSpinner from "../UI/loadingSpinner/LoadingSpinner";
import { ICustomersTable } from "../../../interfaces/Itable";
import EditCustomer from "../edit/editCustomer/EditCustomer";

const API_URL = "http://localhost:8005/api/users";

function CustomerEdit() {
  const { t } = useTranslation();
  const { userId } = useParams();
  const navigate = useNavigate();
  
  const [customer, setCustomer] = useState<ICustomersTable | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomerById = useCallback(async () => {
    if (!userId) return;
    
    const accessToken = localStorage.getItem("jwt_token");
    if (!accessToken) {
      setError(t("noAccessToken"));
      return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_URL}/${userId}`, {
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
        setCustomer(responseData.data);
      } else {
        throw new Error(responseData.message || t("invalidResponseFormat"));
      }
    } catch (error) {
      console.error("Error fetching product:", error);
      setError(error instanceof Error ? error.message : t("unknownError"));
    } finally {
      setIsLoading(false);
    }
  }, [userId, t]);

  useEffect(() => {
    fetchCustomerById();
  }, [fetchCustomerById]);

  const handleSubmit = async (updatedCustomer: ICustomersTable) => {
    const accessToken = localStorage.getItem("jwt_token");
    if (!accessToken) {
      setError(t("noAccessToken"));
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await fetch(`${API_URL}/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(updatedCustomer),
      });

      if (!response.ok) {
        throw new Error(`${t("failedToUpdateCustomer")}: ${response.status}`);
      }

      const responseData = await response.json();
      
      if (responseData.success) {
        // Show success message or notification
        navigate("/customers"); // Navigate to products list after successful update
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