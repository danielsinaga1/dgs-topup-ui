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
import { api } from "../../../api/apiClient";
import classes from "./Customers.module.scss";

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

// Constants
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
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.get<any[]>("/api/users");
      setUsers(transformUserData(data ?? []));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t("unknownError");
      setError(errorMessage);
      toast.error(t("errorLoadingCustomers") + ": " + errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [transformUserData, t]);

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
      const userData = { ...formData, password: "defaultPassword123" };
      await api.post("/api/users", userData);
      toast.success(t("customerAddedSuccessfully"));
      await fetchUsers();
      toggleModal();
      resetForm();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t("failedToAddCustomer");
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, isFormValid, isSubmitting, fetchUsers, toggleModal, resetForm, t, focusFirstErrorField]);

  // Memoized components
  const actionButtons = useMemo(() => (
    <div className={classes.actionsToolbar}>
      <Button
        type="button"
        onClick={toggleModal}
        className={classes.btnPrimary}
        disabled={isLoading}
      >
        <Icon icon="mdi:plus" /> {t("addCustomer")}
      </Button>

      <Button
        type="button"
        onClick={fetchUsers}
        className={classes.btnSecondary}
        disabled={isLoading}
      >
        <Icon icon="mdi:sync" className={isLoading ? classes.iconSpin : ""} />
        {isLoading ? t("synchronizing") : t("synchronize")}
      </Button>
    </div>
  ), [toggleModal, fetchUsers, isLoading, t]);

  const tableComponent = useMemo(() => {
    if (isLoading) return <LoadingSpinner />;

    if (error) {
      return (
        <div className={classes.errorContainer}>
          <div className={classes.errorMessage}>{t("errorLoadingCustomers")}: {error}</div>
          <Button type="button" onClick={fetchUsers} className={classes.retryButton}>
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
        <form onSubmit={handleSubmitCustomer} className={classes.productForm} noValidate>
          {FORM_FIELDS.map((field) => (
            <div key={field.id} className={classes.formField}>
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
            </div>
          ))}
        </form>
      </FormModal>
    );
  }, [showModal, handleSubmitCustomer, toggleModal, isSubmitting, isFormValid, formData, formErrors, t]);

  return (
    <section className={classes.customersContainer}>
      {actionButtons}
      <h2 className={classes.sectionTitle}>{t("customers")}</h2>
      {tableComponent}
      {formModal}
    </section>
  );
}

export default React.memo(Customers);