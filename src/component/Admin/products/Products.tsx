import React, { useState, useMemo, useCallback, useEffect, FormEvent, useRef } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { Icon } from "@iconify/react";
import { IProductTable, IProductFormData } from "../../../interfaces/Itable";
import { productsHeader } from "../constants/tables";
import LoadingSpinner from "../UI/loadingSpinner/LoadingSpinner";
import CustomTable from "../tables/customTable/CustomTable";
import FormModal from "../UI/formModal/FormModal";
import Input from "../UI/input/Input";
import Button from "../UI/button/Button";
import classes from "./Products.module.scss";
// Constants
const API_URL = "http://localhost:8005/api/products";
const TABLE_LIMIT = 10;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];
const DEBOUNCE_DELAY = 300; // ms for search debouncing

// Types
interface ProductFormData extends IProductFormData {
  image_path?: File | null;
}

interface FormField {
  id: keyof ProductFormData;
  label: string;
    type: 'text' | 'select' | 'file';
  placeholder: string;
  required: boolean;
  options?: { value: string; label: string }[]; // For select fields
    // validation?: (value: string) => string | null;

}

// Form field configuration
const FORM_FIELDS: FormField[] = [
  { 
    id: "slug", 
    label: "productSlug", 
    type: "text", 
    placeholder: "enterProductSlug",
    required: true 
  },
  { 
    id: "name", 
    label: "productName", 
    type: "text", 
    placeholder: "enterProductName",
    required: true 
  },
  { 
    id: "category", 
    label: "productCategory", 
    type: "text", 
    placeholder: "enterProductCategory",
    required: true,
    
  },
  { 
    id: "publisher", 
    label: "publisher", 
    type: "text", 
    placeholder: "enterProductPublisher",
    required: true 
  },
] as const;

// Initial form state
const INITIAL_FORM_DATA: ProductFormData = {
  slug: "",
  name: "",
  category: "",
  publisher: "",
  image_path: null
};

// Custom hook for debounced search
const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// Custom hook for form validation
const useFormValidation = (formData: ProductFormData, t: (key: string) => string) => {
  return useMemo(() => {
    const errors: Record<string, string> = {};
    
    // Validate required text fields
    FORM_FIELDS.forEach(field => {
      const value = formData[field.id];
      if (field.required && (!value || !value.toString().trim())) {
        errors[field.id] = t(`${field.id}Required`);
      }
    });
    
    return {
      errors,
      isValid: Object.keys(errors).length === 0
    };
  }, [formData, t]);
};

// Custom hook for API calls
const useApi = () => {
  const { t } = useTranslation();
  
  const getAuthToken = useCallback(() => {
    const token = localStorage.getItem("jwt_token");
    if (!token) {
      throw new Error(t("noAccessToken"));
    }
    return token;
  }, [t]);

  const apiCall = useCallback(async (
    url: string, 
    method: string = 'GET', 
    body?: FormData | object, 
    isMultipart: boolean = false
  ) => {
    const token = getAuthToken();
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`
    };

    if (!isMultipart && !(body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }
    
    try {
      const response = await fetch(url, {
        method,
        headers,
        body: body instanceof FormData 
          ? body 
          : (body ? JSON.stringify(body) : undefined)
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      return data;
    } catch (error) {
      console.error(`API call failed [${method} ${url}]:`, error);
      throw error;
    }
  }, [getAuthToken]);

  return { apiCall };
};

// Image validation utility
const validateImageFile = (file: File, t: (key: string) => string): string | null => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return t("onlyImagesAllowed");
  }
  
  if (file.size > MAX_FILE_SIZE) {
    return t("imageTooLarge");
  }
  
  return null;
};

// Main Products component
const Products: React.FC = () => {
  const { t } = useTranslation();
  const { apiCall } = useApi();
  
  // Refs
  const formRefsObj = useRef<Record<string, React.RefObject<HTMLInputElement>>>({});
  
  // State
  const [products, setProducts] = useState<IProductTable[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [formData, setFormData] = useState<ProductFormData>(INITIAL_FORM_DATA);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  
  // Debounced search
  const debouncedSearchQuery = useDebounce(searchQuery, DEBOUNCE_DELAY);
  
  // Form validation
  const { errors: validationErrors, isValid } = useFormValidation(formData, t);
  
  // Combine validation and manual errors
  const allErrors = useMemo(() => ({
    ...validationErrors,
    ...formErrors
  }), [validationErrors, formErrors]);

  // Initialize refs
  useEffect(() => {
    FORM_FIELDS.forEach(field => {
      formRefsObj.current[field.id] = React.createRef();
    });
    formRefsObj.current.image = React.createRef();
  }, []);

  // Fetch products
  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const responseData = await apiCall(`${API_URL}`);
      
      if (responseData?.success && Array.isArray(responseData.data)) {
        setProducts(responseData.data);
      } else {
        throw new Error(responseData?.message || t("invalidResponseFormat"));
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t("unknownError");
      console.error("Error fetching products:", error);
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [apiCall, t]);

  // Search products with debouncing
  const searchProducts = useCallback(async (query: string) => {
    if (!query.trim()) {
      fetchProducts();
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const responseData = await apiCall(`${API_URL}/search?query=${encodeURIComponent(query.trim())}`);
      
      if (responseData?.success && Array.isArray(responseData.data)) {
        setProducts(responseData.data);
      } else {
        throw new Error(responseData?.message || t("invalidResponseFormat"));
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t("unknownError");
      console.error("Error searching products:", error);
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [apiCall, fetchProducts, t]);

  // Effect for debounced search
  useEffect(() => {
    if (debouncedSearchQuery !== searchQuery) {
      return; // Skip if values don't match (still debouncing)
    }
  }, [debouncedSearchQuery, searchProducts]);

  // Load products on mount
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Form management
  const resetForm = useCallback(() => {
    setFormData(INITIAL_FORM_DATA);
    setImagePreview(null);
    setFormErrors({});
  }, []);

  const toggleModal = useCallback(() => {
    setShowModal(prev => {
      if (prev) resetForm(); // Reset form when closing
      return !prev;
    });
  }, [resetForm]);

  // Input handlers
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    
    setFormData(prev => ({ ...prev, [id]: value }));
    
    // Clear error for this field
    if (allErrors[id]) {
      setFormErrors(prev => ({ ...prev, [id]: "" }));
    }
  }, [allErrors]);

  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  }, []);

  const handleImageChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    
    if (!file) {
      setImagePreview(null);
      setFormData(prev => ({ ...prev, image: null }));
      setFormErrors(prev => ({ ...prev, image: "" }));
      return;
    }
    
    // Validate file
    const validationError = validateImageFile(file, t);
    if (validationError) {
      setFormErrors(prev => ({ ...prev, image: validationError }));
      return;
    }
    
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.onerror = () => {
      setFormErrors(prev => ({ ...prev, image: t("failedToReadImage") }));
    };
    reader.readAsDataURL(file);
    
    // Update form data and clear errors
    setFormData(prev => ({ ...prev, image: file }));
    setFormErrors(prev => ({ ...prev, image: "" }));
  }, [t]);

  const removeImage = useCallback(() => {
    setImagePreview(null);
    setFormData(prev => ({ ...prev, image: null }));
    setFormErrors(prev => ({ ...prev, image: "" }));
    
    // Reset file input
    if (formRefsObj.current.image?.current) {
      formRefsObj.current.image.current.value = "";
    }
  }, []);

  // Form submission
  const handleSubmitProduct = useCallback(async () => {
    // Validate form
    if (!isValid) {
      // Focus first field with error
      for (const fieldId of Object.keys(allErrors)) {
        if (allErrors[fieldId] && formRefsObj.current[fieldId]?.current) {
          formRefsObj.current[fieldId].current?.focus();
          break;
        }
      }
      toast.error(t("pleaseFixFormErrors"));
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const productFormData = new FormData();
      
      // Add text fields
      FORM_FIELDS.forEach(field => {
        const value = formData[field.id];
        if (value) {
          productFormData.append(field.id, value.toString());
        }
      });
      
      // Add image if present
      if (formData.image_path) {
        productFormData.append("image_path", formData.image_path);
      }
      
      const responseData = await apiCall(API_URL, "POST", productFormData, true);

      if (responseData?.success) {
        toast.success(t("productAddedSuccessfully"));
        await fetchProducts(); // Refresh the list
        toggleModal();
      } else {
        throw new Error(responseData?.message || t("failedToAddProduct"));
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t("failedToAddProduct");
      console.error("Error adding product:", error);
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, isValid, allErrors, apiCall, fetchProducts, toggleModal, t]);

  const handleFormSubmit = useCallback((e: FormEvent) => {
    e.preventDefault();
    handleSubmitProduct();
  }, [handleSubmitProduct]);

  const handleSearch = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    searchProducts(searchQuery);
  }, [searchQuery, searchProducts]);

  // Delete handler for table
  const handleDeleteProduct = useCallback(async (id: number) => {
    try {
      const responseData = await apiCall(`${API_URL}/${id}`, "DELETE");
      
      if (responseData?.success) {
        toast.success(t("productDeletedSuccessfully"));
        await fetchProducts();
      } else {
        throw new Error(responseData?.message || t("failedToDeleteProduct"));
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t("failedToDeleteProduct");
      console.error("Error deleting product:", error);
      toast.error(errorMessage);
    }
  }, [apiCall, fetchProducts, t]);

  // Memoized components
  const actionsToolbar = useMemo(() => (
    <div className={classes.actionsToolbar}>
      <Button type="button" onClick={toggleModal} className={classes.btnPrimary}>
        <Icon icon="mdi:plus" /> {t("addProduct")}
      </Button>
      
      <Button 
        type="button" 
        onClick={fetchProducts} 
        className={classes.btnSecondary}
        disabled={isLoading}
      >
        <Icon icon="mdi:sync" className={isLoading ? classes.iconSpin : ""} />
        {isLoading ? t("synchronizing") : t("synchronize")}
      </Button>
      
      <form onSubmit={handleSearch} className={classes.searchForm}>
        <Input
          id="searchQuery"
          type="text"
          placeholder={t("searchProducts")}
          value={searchQuery}
          onChange={handleSearchChange}
        />
        <Button type="submit" className={classes.btnSearch} disabled={isLoading}>
          <Icon icon="mdi:magnify" />
        </Button>
      </form>
    </div>
  ), [toggleModal, fetchProducts, isLoading, searchQuery, handleSearchChange, handleSearch, t]);

  const tableComponent = useMemo(() => {
    if (isLoading) {
      return (
        <div className={classes.loadingContainer}>
          <LoadingSpinner />
          <p>{t("loadingProducts")}</p>
        </div>
      );
    }
    
    if (error) {
      return (
        <div className={classes.errorContainer}>
          <div className={classes.errorMessage}>
            <Icon icon="mdi:alert-circle" />
            {t("errorLoadingProducts")}: {error}
          </div>
          <Button type="button" onClick={fetchProducts} className={classes.retryButton}>
            <Icon icon="mdi:refresh" />
            {t("tryAgain")}
          </Button>
        </div>
      );
    }
    
    if (products.length === 0) {
      return (
        <div className={classes.emptyState}>
          <Icon icon="mdi:package-variant" className={classes.emptyIcon} />
          <h3>{t("noProductsFound")}</h3>
          <p>{t("addFirstProduct")}</p>
          <Button type="button" onClick={toggleModal} className={classes.btnPrimary}>
            <Icon icon="mdi:plus" /> {t("addProduct")}
          </Button>
        </div>
      );
    }
    
    return (
      <CustomTable 
        limit={TABLE_LIMIT} 
        headData={productsHeader} 
        bodyData={products}
        onDelete={handleDeleteProduct}
      />
    );
  }, [products, isLoading, error, fetchProducts, toggleModal, handleDeleteProduct, t]);

  const modalContent = useMemo(() => {
    if (!showModal) return null;

    return (
      <FormModal
        title={t("addNewProduct")}
        onConfirm={handleSubmitProduct}
        onCancel={toggleModal}
        confirmDisabled={isSubmitting || !isValid}
        confirmText={isSubmitting ? t("submitting") : t("addProduct")}
      >
        <form onSubmit={handleFormSubmit} className={classes.productForm}>
          {/* Text Fields */}
          {FORM_FIELDS.map(field => (
            <Input
              key={field.id}
              ref={formRefsObj.current[field.id]}
              id={field.id}
              type={field.type}
              placeholder={t(field.placeholder)}
              value={formData[field.id] as string || ""}
              onChange={handleInputChange}
              error={allErrors[field.id]}
              label={t(field.label)}
              required={field.required}
            />
          ))}

          {/* Image Upload */}
          <div className={classes.imgWrapper}>
            <div 
              className={classes.uploadIcon} 
              onClick={() => formRefsObj.current.image?.current?.click()}
            >
              <Icon icon="akar-icons:cloud-upload" />
              <span>{t("uploadProductImage")}</span>
            </div>
            
            <div className={classes.fileInputControl}>
              <Input
                ref={formRefsObj.current.image}
                className={classes.pic}
                type="file"
                id="image_path"
                accept={ALLOWED_IMAGE_TYPES.join(",")}
                onChange={handleImageChange}
                error={allErrors.image}
                label={t("productImage")}
              />
            </div>
            
            {imagePreview && (
              <div className={classes.previewContainer}>
                <img
                  className={classes.pic}
                  src={imagePreview}
                  alt={t("productImagePreview")}
                />
                <Button
                  type="button"
                  className={`${classes.btnDanger} ${classes.btnSm}`}
                  onClick={removeImage}
                >
                  <Icon icon="mdi:delete" /> {t("removeImage")}
                </Button>
              </div>
            )}
          </div>
          
          {isSubmitting && (
            <div className={classes.uploadProgress}>
              <LoadingSpinner size="small" />
              <span>{t("processingRequest")}</span>
            </div>
          )}
        </form>
      </FormModal>
    );
  }, [showModal, formData, allErrors, imagePreview, isSubmitting, isValid, handleFormSubmit, handleInputChange, handleImageChange, removeImage, handleSubmitProduct, toggleModal, t]);

  return (
    <section className={classes.productsContainer}>
      {actionsToolbar}
      <h2 className={classes.sectionTitle}>{t("products")}</h2>
      {tableComponent}
      {modalContent}
    </section>
  );
};

export default React.memo(Products);