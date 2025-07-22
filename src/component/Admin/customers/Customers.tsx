import { useTranslation } from "react-i18next";
import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { toast } from "react-toastify";
import { Button } from "react-bootstrap";
import { Icon } from "@iconify/react";

// Components
import CustomTable from "../tables/customTable/CustomTable";
import LoadingSpinner from "../UI/loadingSpinner/LoadingSpinner";
import FormModal from "../UI/formModal/FormModal";
import Input from "../UI/input/Input";
import { customersHeader } from "../constants/tables";

// Types
interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  privileges: string;
}

interface FormField {
  id: keyof FormData;
  label: string;
  type: string;
  placeholder: string;
  required: boolean;
}

interface FormData {
  username: string;
  email: string;
}

interface ApiResponse {
  success?: boolean;
  data?: any[];
  message?: string;
}

// Constants
const API_URL = "http://localhost:8005/api/users";
const TABLE_LIMIT = 10;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FORM_FIELDS: FormField[] = [
  {
    id: "username",
    label: "customerUsername",
    type: "text",
    placeholder: "enterCustomerUsername",
    required: true,
  },
  {
    id: "email",
    label: "customerEmail",
    type: "email",
    placeholder: "enterCustomerEmail",
    required: true,
  },
];

// Custom hooks
const useAuthToken = () => {
  const { t } = useTranslation();
  
  return useCallback(() => {
    const token = localStorage.getItem("jwt_token");
    if (!token) {
      throw new Error(t("noAccessToken"));
    }
    return token;
  }, [t]);
};

const useApiCall = () => {
  const getAuthToken = useAuthToken();
  
  return useCallback(
    async (url: string, options: { method?: string; body?: any; headers?: Record<string, string> } = {}) => {
      const { method = "GET", body, headers = {} } = options;
      
      const token = getAuthToken();
      const finalHeaders = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...headers,
      };

      const config: RequestInit = { 
        method, 
        headers: finalHeaders,
        body: body ? JSON.stringify(body) : undefined
      };

      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP Error: ${response.status}`);
      }
      
      return data;
    },
    [getAuthToken]
  );
};

const useFormValidation = (formData: FormData) => {
  const { t } = useTranslation();
  
  return useMemo(() => {
    const errors: Partial<Record<keyof FormData, string>> = {};

    if (!formData.username?.trim()) {
      errors.username = t("usernameRequired");
    } else if (formData.username.length < 3) {
      errors.username = t("usernameTooShort");
    }

    if (!formData.email?.trim()) {
      errors.email = t("emailRequired");
    } else if (!EMAIL_REGEX.test(formData.email)) {
      errors.email = t("invalidEmailFormat");
    }

    return {
      errors,
      isValid: Object.keys(errors).length === 0
    };
  }, [formData, t]);
};

function Customers() {
  const { t } = useTranslation();
  const apiCall = useApiCall();
  const formRefsObj = useRef<Record<string, React.RefObject<HTMLInputElement>>>({});
  
  // State management
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<FormData>({ username: "", email: "" });

  // Form validation
  const { errors: formErrors, isValid: isFormValid } = useFormValidation(formData);

  // Initialize refs once
  useEffect(() => {
    FORM_FIELDS.forEach((field) => {
      if (!formRefsObj.current[field.id]) {
        formRefsObj.current[field.id] = React.createRef();
      }
    });
  }, []);

  // Transform user data with better error handling
  const transformUserData = useCallback((userData: any[]): User[] => {
    return userData.map(user => ({
      id: user.id,
      username: user.username || "Unknown",
      email: user.email || "No email",
      role: user.roles?.[0]?.name || "N/A",
      privileges: user.roles?.[0]?.privileges?.map((p: any) => p.name).join(", ") || "None"
    }));
  }, []);

  // Optimized fetch function with better error handling
  const fetchUsers = useCallback(async () => {
    if (isLoading) return; // Prevent duplicate requests
    
    setIsLoading(true);
    setError(null);

    try {
      const responseData: ApiResponse = await apiCall(API_URL);
      
      let userData: any[] = [];
      if (Array.isArray(responseData)) {
        userData = responseData;
      } else if (responseData?.success && Array.isArray(responseData.data)) {
        userData = responseData.data;
      } else {
        throw new Error(responseData?.message || t("invalidResponseFormat"));
      }

      setUsers(transformUserData(userData));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t("unknownError");
      setError(errorMessage);
      toast.error(t("errorLoadingCustomers") + ": " + errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [apiCall, transformUserData, t, isLoading]);

  // Initial data fetch
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Form handling
  const resetForm = useCallback(() => {
    setFormData({ username: "", email: "" });
  }, []);

  const toggleModal = useCallback(() => {
    setShowModal(prev => {
      if (prev) resetForm(); // Reset only when closing
      return !prev;
    });
  }, [resetForm]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { id, value } = e.target;
      setFormData(prev => ({ ...prev, [id]: value.trim() }));
    },
    []
  );

  const focusFirstErrorField = useCallback(() => {
    const firstErrorField = Object.keys(formErrors)[0] as keyof FormData;
    if (firstErrorField && formRefsObj.current[firstErrorField]?.current) {
      formRefsObj.current[firstErrorField].current?.focus();
    }
  }, [formErrors]);

  const handleSubmitCustomer = useCallback(async (e?: React.FormEvent) => {
    e?.preventDefault();
    
    if (!isFormValid) {
      focusFirstErrorField();
      toast.warning(t("pleaseFixFormErrors"));
      return;
    }

    if (isSubmitting) return; // Prevent double submission

    setIsSubmitting(true);

    try {
      const userData = {
        ...formData,
        password: "defaultPassword123" // TODO: Handle password generation properly
      };

      await apiCall(API_URL, { 
        method: "POST", 
        body: userData
      });

      toast.success(t("customerAddedSuccessfully"));
      await fetchUsers(); // Refresh data
      toggleModal();
      resetForm();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t("failedToAddCustomer");
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, isFormValid, isSubmitting, apiCall, fetchUsers, toggleModal, resetForm, t, focusFirstErrorField]);

  // Memoized components
  const actionButtons = useMemo(() => (
    <div className="actions-toolbar">
      <Button 
        type="button" 
        onClick={toggleModal} 
        className="btn-primary"
        disabled={isLoading}
      >
        <Icon icon="mdi:plus" /> {t("addCustomer")}
      </Button>

      <Button 
        type="button" 
        onClick={fetchUsers} 
        className="btn-secondary" 
        disabled={isLoading}
      >
        <Icon icon="mdi:sync" className={isLoading ? "icon-spin" : ""} />
        {isLoading ? t("synchronizing") : t("synchronize")}
      </Button>
    </div>
  ), [toggleModal, fetchUsers, isLoading, t]);

  const tableComponent = useMemo(() => {
    if (isLoading) return <LoadingSpinner />;

    if (error) {
      return (
        <div className="error-container">
          <div className="error-message">{t("errorLoadingCustomers")}: {error}</div>
          <Button type="button" onClick={fetchUsers} className="retry-button">
            <Icon icon="mdi:refresh" /> {t("tryAgain")}
          </Button>
        </div>
      );
    }

    return <CustomTable limit={TABLE_LIMIT} headData={customersHeader} bodyData={users} />;
  }, [users, isLoading, error, fetchUsers, t]);

  const formModal = useMemo(() => {
    if (!showModal) return null;

    return (
      <FormModal
        title={t("addNewCustomer")}
        onConfirm={handleSubmitCustomer}
        onCancel={toggleModal}
        confirmDisabled={isSubmitting || !isFormValid}
        confirmText={isSubmitting ? t("submitting") : t("addCustomer")}
      >
        <form onSubmit={handleSubmitCustomer} className="product-form" noValidate>
          {FORM_FIELDS.map((field) => (
            <div key={field.id} className="form-field">
              <Input
                ref={formRefsObj.current[field.id]}
                id={field.id}
                type={field.type}
                placeholder={t(field.placeholder)}
                onChange={handleInputChange}
                label={t(field.label)}
                required={field.required}
                value={formData[field.id]}
                error={formErrors[field.id]}
              />
              {formErrors[field.id] && (
                <div className="error-text">{formErrors[field.id]}</div>
              )}
            </div>
          ))}
        </form>
      </FormModal>
    );
  }, [showModal, handleSubmitCustomer, toggleModal, isSubmitting, isFormValid, formData, formErrors, t]);

  return (
    <section className="customers-container">
      {actionButtons}
      <h2 className="section-title">{t("customers")}</h2>
      {tableComponent}
      {formModal}
    </section>
  );
}

export default React.memo(Customers);