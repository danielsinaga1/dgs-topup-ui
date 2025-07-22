import React, { ChangeEvent, FormEvent, useRef, useState, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify/react";

import Card from "../../UI/card/Card";
import Button from "../../UI/button/Button";
import Input from "../../UI/input/Input";
import { ICustomersTable } from "../../../../interfaces/Itable";

import classes from "./EditCustomer.module.scss";

interface EditCustomerProps {
  customer?: ICustomersTable;
  onSubmit: (updatedCustomer: ICustomersTable) => void;
  onCancel?: () => void;
  isSubmitting?: boolean;
}

// Memoized AccountInfo component
const AccountInfo: React.FC<{
  title: string;
  icon: string;
  value: string;
  className?: string;
}> = React.memo(({ title, icon, value, className }) => (
  <div className={classes.account__info}>
    <p>{title}</p>
    <div className={className}>
      <Icon icon={icon} width="24" />
      <div>{value}</div>
    </div>
  </div>
));

AccountInfo.displayName = 'AccountInfo';

const EditCustomer: React.FC<EditCustomerProps> = ({
  customer,
  onSubmit,
  onCancel,
  isSubmitting = false
}) => {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Initialize form data with useMemo for better performance
  const initialFormData = useMemo(() => ({
    username: customer?.username || '',
    email: customer?.email || '',
  }), [customer?.username, customer?.email]);

  const [formData, setFormData] = useState(initialFormData);

  // Memoized handlers to prevent unnecessary re-renders
  const handleInputChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [id]: value
    }));
  }, []);

  const handleSubmit = useCallback((e: FormEvent) => {
    e.preventDefault();
    
    const updatedCustomer: ICustomersTable = {
      id: customer?.id || 0,
      username: formData.username,
      email: formData.email,
    };
    
    onSubmit(updatedCustomer);
  }, [customer?.id, formData.username, formData.email, onSubmit]);

  const handleFileUpload = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  // Memoized validation
  const isFormValid = useMemo(() => {
    return formData.username.trim() !== '' && 
           formData.email.trim() !== '' &&
           /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
  }, [formData.username, formData.email]);

  // Check if form has changes
  const hasChanges = useMemo(() => {
    return formData.username !== (customer?.username || '') ||
           formData.email !== (customer?.email || '');
  }, [formData.username, formData.email, customer?.username, customer?.email]);

  // Memoized button states
  const submitButtonConfig = useMemo(() => ({
    disabled: isSubmitting || !isFormValid || !hasChanges,
    text: isSubmitting ? t("uploading") : t("upload")
  }), [isSubmitting, isFormValid, hasChanges, t]);

  return (
    <div className={classes.edit__container}>
      <div className={classes.edit__left}>
        <Card>
          <div className={classes.account}>
            <AccountInfo 
              title={t("AccountDetails")}
              icon="majesticons:user-line"
              value={formData.username}
              className={classes.account__info__userName}
            />
            <AccountInfo 
              title={t("contacts")}
              icon="fontisto:email"
              value={formData.email}
              className={classes.account__contact__email}
            />
          </div>
        </Card>
      </div>

      <div className={classes.edit__right}>
        <Card>
          <div className={classes.account}>
            <h3 className={classes.subTitle}>
              <Icon icon="fluent:edit-16-regular" width="24" />
              {t("edit")}
            </h3>
            
            <div className={classes.img_wrapper}>
              <div className={classes.upload_icon} onClick={handleFileUpload}>
                <Icon icon="akar-icons:cloud-upload" />
              </div>
              <div className={classes.file_input_control}>
                <input
                  ref={fileInputRef}
                  className={classes.file_input}
                  type="file"
                  id="avatar"
                  name="avatar"
                  accept="image/png, image/jpeg"
                />
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <Input
                id="username"
                type="text"
                value={formData.username}
                onChange={handleInputChange}
                placeholder={t("Username")}
                required
              />
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder={t("Email")}
                required
              />
              
              <div className={classes.btn__wrapper}>
                <Button 
                  type="submit" 
                  disabled={submitButtonConfig.disabled}
                >
                  {submitButtonConfig.text}
                </Button>
                <Button 
                  outline={true} 
                  onClick={onCancel} 
                  type="button"
                  disabled={isSubmitting}
                >
                  {t("cancel")}
                </Button>
              </div>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default React.memo(EditCustomer);