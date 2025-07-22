import React, { useState, useRef, useCallback, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify/react";
import { toast } from "react-toastify";

import Card from "../../UI/card/Card";
import Button from "../../UI/button/Button";
import Input from "../../UI/input/Input";
import { IProductTable as Props } from "../../../../interfaces/Itable";
import classes from "./EditProduct.module.scss";

interface EditProductProps {
  product?: Props;
  onSubmit: (updatedProduct: Props, file?: File) => void;
  onCancel?: () => void;
  isSubmitting?: boolean;
}

interface FormData {
  slug: string;
  name: string;
  category: string;
  publisher: string;
}

// Constants
const ALLOWED_FILE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'] as const;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPT_TYPES = ALLOWED_FILE_TYPES.join(',');

// Memoized ProductInfo component
const ProductInfoItem: React.FC<{
  title: string;
  value: string;
}> = React.memo(({ title, value }) => (
  <div className={classes.product__info__item}>
    <div className={classes.title}>{title}</div>
    <div className={classes.value}>{value || '-'}</div>
  </div>
));

ProductInfoItem.displayName = 'ProductInfoItem';

// Memoized ImagePreview component
const ImagePreview: React.FC<{
  src?: string;
  alt: string;
  onError: () => void;
  noImageText: string;
}> = React.memo(({ src, alt, onError, noImageText }) => {
  if (!src) {
    return (
      <div className={classes.no_image}>
        <Icon icon="ph:image" width="48" height="48" />
        <span>{noImageText}</span>
      </div>
    );
  }

  return (
    <img
      className={classes.pic}
      src={src}
      alt={alt}
      onError={onError}
      loading="lazy"
    />
  );
});

ImagePreview.displayName = 'ImagePreview';

const EditProduct: React.FC<EditProductProps> = ({ 
  product, 
  onSubmit, 
  onCancel, 
  isSubmitting = false 
}) => {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Initialize form data - Fixed duplicate name field
  const initialFormData = useMemo((): FormData => ({
    slug: product?.slug || '',
    name: product?.name || '',
    category: product?.category || '',
    publisher: product?.publisher || ''
  }), [product?.slug, product?.name, product?.category, product?.publisher]);

  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | undefined>(
    product?.imagePath
  );
  const [imageError, setImageError] = useState(false);

  // Reset form when product changes
  useEffect(() => {
    setFormData(initialFormData);
    setSelectedFile(null);
    setImagePreview(product?.imagePath);
    setImageError(false);
  }, [initialFormData, product?.imagePath]);

  // Memoized handlers
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [id]: value
    }));
  }, []);

  // Optimized file validation
  const validateFile = useCallback((file: File): string | null => {
    if (!ALLOWED_FILE_TYPES.includes(file.type as any)) {
      return t('invalidFileType');
    }
    
    if (file.size > MAX_FILE_SIZE) {
      return t('fileTooLarge');
    }
    
    return null;
  }, [t]);

  // Handle file selection with better error handling
  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateFile(file);
    if (validationError) {
      toast.error(validationError);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    setSelectedFile(file);
    setImageError(false);

    // Create preview with error handling
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setImagePreview(result);
    };
    reader.onerror = () => {
      toast.error(t('errorReadingFile'));
    };
    reader.readAsDataURL(file);
  }, [validateFile, t]);

  // Memoized validation
  const formValidation = useMemo(() => {
    const errors: string[] = [];
    
    if (!formData.name.trim()) {
      errors.push(t('productNameRequired'));
    }
    
    if (!formData.slug.trim()) {
      errors.push(t('slugRequired'));
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }, [formData.name, formData.slug, t]);

  // Handle form submission with better validation
  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formValidation.isValid) {
      toast.error(formValidation.errors.join('\n'));
      return;
    }

    // Create updated product object with proper type safety
    const updatedProduct: Props = {
      id: product?.id || 0,
      slug: formData.slug.trim(),
      name: formData.name.trim(),
      category: formData.category.trim(),
      publisher: formData.publisher.trim(),
      imagePath: product?.imagePath,
      createdAt: product?.createdAt
    };

    onSubmit(updatedProduct, selectedFile || undefined);
  }, [formValidation, formData, product, selectedFile, onSubmit]);

  // Handle image upload click
  const handleImageUploadClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  // Handle image error
  const handleImageError = useCallback(() => {
    setImageError(true);
  }, []);

  // Check if form has changes - optimized
  const hasChanges = useMemo(() => {
    return (
      formData.slug !== initialFormData.slug ||
      formData.name !== initialFormData.name ||
      formData.category !== initialFormData.category ||
      formData.publisher !== initialFormData.publisher ||
      selectedFile !== null
    );
  }, [formData, initialFormData, selectedFile]);

  // Product info items - optimized
  const productInfoItems = useMemo(() => [
    { title: t("slug"), value: formData.slug },
    { title: t("proName"), value: formData.name },
    { title: t("category"), value: formData.category },
    { title: t("publisher"), value: formData.publisher }
  ], [formData, t]);

  // Button configuration
  const buttonConfig = useMemo(() => ({
    submit: {
      disabled: isSubmitting || !formValidation.isValid || !hasChanges,
      text: isSubmitting ? t("uploading") : t("update")
    },
    cancel: {
      disabled: isSubmitting
    }
  }), [isSubmitting, formValidation.isValid, hasChanges, t]);

  // Current image source
  const currentImageSrc = useMemo(() => {
    return imageError ? undefined : (imagePreview || product?.imagePath);
  }, [imageError, imagePreview, product?.imagePath]);

  return (
    <div className={classes.edit__container}>
      {/* Left Panel - Preview */}
      <div className={classes.edit__left}>
        <Card>
          <div className={classes.img_wrapper}>
            <ImagePreview
              src={currentImageSrc}
              alt="product preview"
              onError={handleImageError}
              noImageText={t('noImage')}
            />
          </div>
          
          <div className={classes.product__info}>
            {productInfoItems.map((item) => (
              <ProductInfoItem
                key={item.title}
                title={item.title}
                value={item.value}
              />
            ))}
          </div>
        </Card>
      </div>

      {/* Right Panel - Edit Form */}
      <div className={classes.edit__right}>
        <Card>
          <div className={classes.product__edit}>
            <h3 className={classes.subTitle}>
              <Icon icon="fluent:edit-16-regular" width="24" />
              {t("edit")}
            </h3>

            {/* Image Upload Section */}
            <div className={classes.img_wrapper}>
              <div 
                className={classes.upload_icon} 
                onClick={handleImageUploadClick}
                title={t('clickToUploadImage')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleImageUploadClick();
                  }
                }}
              >
                <Icon icon="akar-icons:cloud-upload" />
                <span>{t('uploadImage')}</span>
              </div>
              
              <input
                ref={fileInputRef}
                className={classes.file_input}
                type="file"
                id="pic"
                name="image_path"
                accept={ACCEPT_TYPES}
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />

              {currentImageSrc && (
                <div className={classes.preview_wrapper}>
                  <ImagePreview
                    src={currentImageSrc}
                    alt="upload preview"
                    onError={handleImageError}
                    noImageText={t('noImage')}
                  />
                </div>
              )}
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} noValidate>
              <Input
                id="slug"
                type="text"
                placeholder={t("slug")}
                value={formData.slug}
                onChange={handleInputChange}
                required
              />
              
              <Input
                id="name"
                type="text"
                placeholder={t("productName")}
                value={formData.name}
                onChange={handleInputChange}
                required
              />
              
              <Input
                id="category"
                type="text"
                placeholder={t("category")}
                value={formData.category}
                onChange={handleInputChange}
              />

              <Input
                id="publisher"
                type="text"
                placeholder={t("publisher")}
                value={formData.publisher}
                onChange={handleInputChange}
              />

              {/* Action Buttons */}
              <div className={classes.btn__wrapper}>
                <Button 
                  type="submit" 
                  disabled={buttonConfig.submit.disabled}
                >
                  {buttonConfig.submit.text}
                </Button>
                
                <Link to="/admin/products">
                  <Button 
                    type="button" 
                    outline={true} 
                    onClick={onCancel}
                    disabled={buttonConfig.cancel.disabled}
                  >
                    {t("cancel")}
                  </Button>
                </Link>
              </div>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default React.memo(EditProduct);