import React, { useState, useMemo, useCallback, useEffect, FormEvent, useRef } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { Icon } from "@iconify/react";
import { INominalOptionFormData, INominalOptionTable } from "../../../interfaces/Itable";
import { nominalOptionsHeader } from "../constants/tables";
import LoadingSpinner from "../UI/loadingSpinner/LoadingSpinner";
import CustomTable from "../tables/customTable/CustomTable";
import FormModal from "../UI/formModal/FormModal";
import Input from "../UI/input/Input";
import Button from "../UI/button/Button";
import classes from "./NominalOptions.module.scss"; // Import CSS modules

const API_URL = "http://localhost:8005/api/nominal-options"; // Adjust the API URL as needed
const TABLE_LIMIT = 10;

// Form field configuration for easy maintenance
const FORM_FIELDS = [
  { 
    id: "denom", 
    label: "nominalOptionsDenom", 
    type: "text", 
    placeholder: "enterNominalOptionsDenom",
    required: true 
  },
  { 
    id: "price", 
    label: "nominalOptionsPrice", 
    type: "number", 
    placeholder: "enterNominalOptionsPrice", 
    step: "0.01",
    min: "0",
    required: true 
  },
  { 
    id: "discount", 
    label: "nominalOptionsDiscount", 
    type: "number", 
    placeholder: "enterNominalOptionsDiscount",
    required: true 
  },
  { 
    id: "sku_code", 
    label: "nominalOptionsSKU", 
    type: "text", 
    placeholder: "enterNominalOptionsSKU",
    required: true 
  },
];

function NominalOptions() {
  const { t } = useTranslation();
  
  // Create refs object with TypeScript support
  const formRefsObj = useRef<Record<string, React.RefObject<{ focus: () => void; value?: string }>>>({});
  
  // State management
  const [nominalOptions, setNominalOptions] = useState<INominalOptionTable[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<INominalOptionFormData>({
    denom: "",
    price: "",
    discount: null,
    sku_code: "",
    isPopular: false,
    name: "",
    productId: undefined,
    isActive: true,
  });
  
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Initialize refs for each field
  useEffect(() => {
    // Create refs for form fields
    FORM_FIELDS.forEach(field => {
      formRefsObj.current[field.id] = React.createRef();
    });
    formRefsObj.current.image = React.createRef();
  }, []);

  // Get authentication token
  const getAuthToken = useCallback(() => {
    const token = localStorage.getItem("jwt_token");
    if (!token) {
      setError(t("noAccessToken"));
      return null;
    }
    return token;
  }, [t]);

  // API call helper
  const apiCall = useCallback(async (
    url: string, 
    method: string, 
    body?: FormData | string, 
    contentType?: string
  ) => {
    const token = getAuthToken();
    if (!token) return null;

    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`
    };

    if (contentType) {
      headers["Content-Type"] = contentType;
    }
    
    const response = await fetch(url, {
      method,
      headers,
      body
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || `Error: ${response.status}`);
    }  
    return data;
    
  }, [getAuthToken]);

  // Fetch nominalOptions from API
  const fetchNominalOptions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const responseData = await apiCall(API_URL, "GET", undefined, "application/json");
      console.log("Fetched Nominal Options:", responseData);
      if (responseData?.success && Array.isArray(responseData.data)) {
        setNominalOptions(responseData.data);  
      } else {
        throw new Error(responseData?.message || t("invalidResponseFormat"));
      }
    } catch (error) {
      console.error("Error fetching Nominal Options:", error);
      setError(error instanceof Error ? error.message : t("unknownError"));
    } finally {
      setIsLoading(false);
    }
  }, [apiCall, t]);

  // Load nominalOptions on component mount
  useEffect(() => {
    fetchNominalOptions();
  }, [fetchNominalOptions]);

  // Reset form state
  const resetForm = useCallback(() => {
    setFormData({
      denom: "",
      price: "",
      discount: null,
      sku_code: "",
      isPopular: false,
      name: "",
      productId: undefined,
      isActive: true,
    });
    
    setFormErrors({});
  }, []);

  // Toggle modal visibility
  const toggleModal = useCallback(() => {
    setShowModal(prev => !prev);
    if (showModal) resetForm();
  }, [showModal, resetForm]);

  // Form validation
  const validateForm = useCallback(() => {
    const errors: Record<string, string> = {};
    
    // Validate required text fields
    FORM_FIELDS.forEach(field => {
      if (field.required && !formData[field.id as keyof typeof formData]?.toString().trim()) {
        errors[field.id] = t(`${field.id}Required`);
      }
    });
    
    // Price validation
    if (formData.price && isNaN(parseFloat(formData.price))) {
      errors.price = t("priceMustBeNumber");
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData, t]);

  // Handle text input changes
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    
    setFormData(prev => ({ ...prev, [id]: value }));
    
    // Clear error for this field
    if (formErrors[id]) {
      setFormErrors(prev => ({ ...prev, [id]: "" }));
    }
  }, [formErrors]);

  // Form submission
  const handleSubmitNominalOptions = useCallback(async () => {
    if (!validateForm()) {
      // Focus first field with error
      for (const field in formErrors) {
        if (formErrors[field] && formRefsObj.current[field]) {
          formRefsObj.current[field].current?.focus();
          break;
        }
      }
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Create FormData for multipart/form-data
      const formDataToSend = new FormData();
      
      // Add all fields to FormData
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          formDataToSend.append(key, value);
        }
      });
      
      const responseData = await apiCall(API_URL, "POST", formDataToSend);

      if (responseData?.success) {
        toast.success(t("productAddedSuccessfully"));
        fetchNominalOptions();
        toggleModal();
        resetForm();
      } else {
        throw new Error(responseData?.message || t("failedToAddNominalOptions"));
      }
    } catch (error) {
      console.error("Error adding nominal options:", error);
      toast.error(error instanceof Error ? error.message : t("failedToAddNominalOptions"));
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, formErrors, validateForm, apiCall, fetchNominalOptions, toggleModal, resetForm, t]);

  // Handle form submission
  const handleFormSubmit = useCallback((e: FormEvent) => {
    e.preventDefault();
    handleSubmitNominalOptions();
  }, [handleSubmitNominalOptions]);

  // Memoized table component
  const tableComponent = useMemo(() => {
    if (isLoading) return <LoadingSpinner />;
    
    if (error) {
      return (
        <div className={classes.errorContainer}>
          <div className={classes.errorMessage}>{t("errorLoadingNominalOptions")}: {error}</div>
          <Button type="button" onClick={fetchNominalOptions} className={classes.retryButton}>
            {t("tryAgain")}
          </Button>
        </div>
      );
    }
    
    return (
      <CustomTable 
        limit={TABLE_LIMIT} 
        headData={nominalOptionsHeader} 
        bodyData={nominalOptions} 
      />
    );
  }, [nominalOptions, isLoading, error, fetchNominalOptions, t]);

  return (
    <section className={classes.nominalOptionsContainer}>
      <div className={classes.actionsToolbar}>
        <Button type="button" onClick={toggleModal} className={classes.btnPrimary}>
          <Icon icon="mdi:plus" /> {t("addNominalOptions")}
        </Button>
        
        <Button 
          type="button" 
          onClick={fetchNominalOptions} 
          className={classes.btnSecondary}
          disabled={isLoading}
        >
          <Icon icon="mdi:sync" className={isLoading ? classes.iconSpin : ""} />
          {isLoading ? t("synchronizing") : t("synchronize")}
        </Button>
      </div>

      <h2 className={classes.sectionTitle}>{t("nominalOptions")}</h2>
      {tableComponent}

      {showModal && (
        <FormModal
          title={t("addNewProduct")}
          onConfirm={handleSubmitNominalOptions}
          onCancel={toggleModal}
          confirmDisabled={isSubmitting}
          confirmText={isSubmitting ? t("submitting") : t("addNominalOptions")}
        >
          <form onSubmit={handleFormSubmit} className={classes.nominalOptionForm}>
            {/* Text Fields */}
            {FORM_FIELDS.map(field => (
              <Input
                key={field.id}
                ref={formRefsObj.current[field.id]}
                id={field.id}
                type={field.type}
                placeholder={t(field.placeholder)}
                value={formData[field.id as keyof typeof formData] as string}
                onChange={handleInputChange}
                error={formErrors[field.id]}
                label={t(field.label)}
                required={field.required}
              />
            ))}
            
            {/* You can uncomment this if you want to add form actions */}
            {/* 
            <div className={classes.formActions}>
              <Button 
                type="submit" 
                className={classes.btnSuccess} 
                disabled={isSubmitting}
              >
                {isSubmitting ? <LoadingSpinner size="small" /> : t("submit")}
              </Button>
              <Button 
                type="button" 
                className={classes.btnSecondary} 
                onClick={toggleModal}
              >
                {t("cancel")}
              </Button>
            </div> 
            */}
          </form>
        </FormModal>
      )}
    </section>
  );
}

export default NominalOptions;