import React, { useState, useCallback, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { INominalOptionTable, IProductTable, ICustomersTable, Itable as Props, complex } from "../../../../interfaces/Itable";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify/react";
import classes from "./CustomTable.module.scss";
import Badge from "../../UI/badge/Badge";
import Card from "../../UI/card/Card";

// Lazy load SweetAlert2 to reduce initial bundle size
const loadSwal = () => import('sweetalert2');

// Constants to avoid re-creation
const IMAGE_FIELDS = ['imagePath', 'image_path', 'imageUrl', 'image_url', 'image', 'thumbnail', 'picture', 'photo'] as const;
const IMAGE_ACTIONS = ['image', 'imagepath', 'image_path'] as const;

// Optimized image component with intersection observer
const ProductImage = React.memo<{ 
  src: string | null | undefined; 
  alt: string; 
  className: string;
}>(({ src, alt, className }) => {
  const [imageState, setImageState] = useState({ error: false, loading: true, visible: false });
  const imgRef = useRef<HTMLImageElement>(null);

  // Intersection Observer for lazy loading
  React.useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setImageState(prev => ({ ...prev, visible: true }));
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleImageError = useCallback(() => {
    setImageState(prev => ({ ...prev, error: true, loading: false }));
  }, []);

  const handleImageLoad = useCallback(() => {
    setImageState(prev => ({ ...prev, loading: false }));
  }, []);

  // Reset states when src changes
  React.useEffect(() => {
    setImageState({ error: false, loading: true, visible: false });
  }, [src]);

  // Early return for no src or error
  if (!src || imageState.error) {
    return (
      <div className={`${className} ${classes.image_placeholder}`} ref={imgRef}>
        <Icon icon="ph:image" width="24" height="24" />
        <span className={classes.no_image_text}>No Image</span>
      </div>
    );
  }

  return (
    <div className={classes.image_container} ref={imgRef}>
      {imageState.loading && imageState.visible && (
        <div className={`${className} ${classes.image_loading}`}>
          <Icon icon="eos-icons:loading" width="24" height="24" />
        </div>
      )}
      {imageState.visible && (
        <img
          src={src}
          alt={alt}
          className={`${className} ${imageState.loading ? classes.image_hidden : ''}`}
          onError={handleImageError}
          onLoad={handleImageLoad}
          loading="lazy"
          crossOrigin="anonymous"
        />
      )}
    </div>
  );
});

ProductImage.displayName = 'ProductImage';

// Optimized property getter with memoization
const getPropertyWithFallbacks = (item: any, columnName: string) => {
  if (item[columnName] !== undefined) return item[columnName];
  
  const variations = [
    columnName.charAt(0).toLowerCase() + columnName.slice(1), // camelCase
    columnName.replace(/([A-Z])/g, "_$1").toLowerCase(), // snake_case
    columnName.replace(/([A-Z])/g, "-$1").toLowerCase(), // kebab-case
    columnName.charAt(0).toUpperCase() + columnName.slice(1) // PascalCase
  ];
  
  return variations.reduce((acc, variation) => acc ?? item[variation], undefined);
};

// Memoized currency formatter
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

// Memoized Actions component
const TableActions: React.FC<{
  id: number;
  editPath: string;
  onDelete: (id: number) => void;
}> = React.memo(({ id, editPath, onDelete }) => (
  <td className={classes.actions}>
    <Icon icon="charm:menu-kebab" />
    <div className={classes.actions__box}>
      <div 
        className={classes.actions__delete} 
        onClick={() => onDelete(id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            onDelete(id);
          }
        }}
      >
        <Icon icon="fluent:delete-24-regular" width="24" />
      </div>
      <div className={classes.actions__edit}>
        <Link to={editPath}>
          <Icon icon="fluent:edit-16-regular" width="24" />
        </Link>
      </div>
    </div>
  </td>
));

TableActions.displayName = 'TableActions';

interface ExtendedProps extends Props {
  renderCell?: (item: any, column: string) => React.ReactNode;
  onDelete?: (id: number) => Promise<void>;
}

const CustomTable: React.FC<ExtendedProps> = React.memo((props) => {
  const { t } = useTranslation();
  const { bodyData, headData, limit, renderCell, onDelete } = props;
  const [currPage, setCurrPage] = useState(0);
  const [deletingItems, setDeletingItems] = useState<Set<number>>(new Set());

  // Memoize initial data with stable reference
  const initDataShow = useMemo(() => {
    if (!bodyData?.length) return [];
    return limit ? bodyData.slice(0, Number(limit)) : bodyData;
  }, [bodyData, limit]);
  
  const [dataShow, setDataShow] = useState(initDataShow);

  // Update dataShow only when initDataShow changes
  React.useEffect(() => {
    setDataShow(initDataShow);
    setCurrPage(0); // Reset to first page when data changes
  }, [initDataShow]);

  // Memoize pagination data
  const paginationData = useMemo(() => {
    if (!limit || !bodyData?.length) return { pages: 1, range: [] };
    
    const totalPages = Math.ceil(bodyData.length / Number(limit));
    return {
      pages: totalPages,
      range: Array.from({ length: totalPages }, (_, i) => i)
    };
  }, [bodyData?.length, limit]);

  // Optimized delete confirmation with better state management
  const showDeleteConfirmation = useCallback(async (id: number) => {
    if (!onDelete || deletingItems.has(id)) return;
    
    try {
      const Swal = (await loadSwal()).default;
      
      const result = await Swal.fire({
        title: t("deleteConfirmation"),
        text: t("deleteConfirmationMessage"),
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: t("yes"),
        cancelButtonText: t("cancel"),
        reverseButtons: true
      });

      if (!result.isConfirmed) return;

      // Add to deleting state
      setDeletingItems(prev => new Set(prev).add(id));

      // Show loading
      Swal.fire({
        title: t("deleting"),
        text: t("pleaseWait"),
        allowOutsideClick: false,
        showConfirmButton: false,
        didOpen: () => Swal.showLoading()
      });
      
      try {
        await onDelete(id);
        await Swal.fire({
          title: t("deleted"),
          text: t("deletedSuccessfully"),
          icon: "success",
          timer: 1500,
          showConfirmButton: false
        });
      } catch (error: any) {
        await Swal.fire({
          title: t("error"),
          text: error.message || t("deleteFailed"),
          icon: "error"
        });
      } finally {
        // Remove from deleting state
        setDeletingItems(prev => {
          const newSet = new Set(prev);
          newSet.delete(id);
          return newSet;
        });
      }
    } catch (error) {
      console.error('Failed to load SweetAlert2:', error);
      setDeletingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  }, [onDelete, t, deletingItems]);

  // Optimized page selection with bounds checking
  const selectPage = useCallback((page: number) => {
    if (!limit || !bodyData?.length || page === currPage || page < 0 || page >= paginationData.pages) return;
    
    const start = Number(limit) * page;
    const end = start + Number(limit);
    setDataShow(bodyData.slice(start, end));
    setCurrPage(page);
  }, [bodyData, limit, currPage, paginationData.pages]);

  // Memoized image URL getter with caching
  const getImageUrl = useMemo(() => {
    const cache = new Map<string, string | null>();
    
    return (item: IProductTable): string | null => {
      const cacheKey = JSON.stringify(item);
      if (cache.has(cacheKey)) return cache.get(cacheKey)!;
      
      for (const field of IMAGE_FIELDS) {
        const value = getPropertyWithFallbacks(item, field);
        if (value && typeof value === 'string' && value.trim()) {
          // Return full URL if already complete
          if (value.startsWith('http')) {
            cache.set(cacheKey, value);
            return value;
          }
          
          // Construct API URL
          const baseUrl = window.location.origin;
          let url: string;
          
          if (value.startsWith('/api/')) {
            url = `${baseUrl}${value}`;
          } else if (value.startsWith('/')) {
            url = `${baseUrl}${value}`;
          } else {
            url = `${baseUrl}/api/products/images/${value}`;
          }
          
          cache.set(cacheKey, url);
          return url;
        }
      }
      
      cache.set(cacheKey, null);
      return null;
    };
  }, []);

  // Memoized row renderers
  const renderProductRow = useCallback((item: IProductTable, index: number) => {
    if (!item || !headData) return null;
    
    const imageUrl = getImageUrl(item);
    const isDeleting = deletingItems.has(item.id);
    
    return (
      <tr key={item.id ?? index} data-product-id={item.id} className={isDeleting ? classes.deleting : ''}>
        {headData.map((column, colIndex) => {
          const columnName = typeof column === 'object' ? column.id : column;
          const columnKey = columnName?.toString().toLowerCase() || '';
          
          // Custom cell renderer priority
          if (renderCell) {
            const customCell = renderCell(item, columnKey);
            if (customCell !== undefined) {
              return <td key={colIndex}>{customCell}</td>;
            }
          }
          
          // Handle specific columns
          if (columnKey === 'actions') {
            return (
              <TableActions
                key={colIndex}
                id={item.id}
                editPath={`/admin/products/${item.id}`}
                onDelete={showDeleteConfirmation}
              />
            );
          }
          
          if (IMAGE_ACTIONS.includes(columnKey as any)) {
            return (
              <td key={colIndex} className={classes.product_name}>
                <ProductImage
                  src={imageUrl}
                  alt={item.name || 'Product image'}
                  className={classes.product_img}
                />
              </td>
            );
          }
          
          // Default column rendering with better formatting
          const value = getPropertyWithFallbacks(item, columnName) ?? item[columnKey as keyof IProductTable];
          
          // Format dates
          if (columnKey.includes('date') || columnKey.includes('time')) {
            try {
              const date = new Date(value as string);
              return <td key={colIndex}>{date.toLocaleDateString('id-ID')}</td>;
            } catch {
              return <td key={colIndex}>{value !== undefined ? String(value) : '-'}</td>;
            }
          }
          
          return <td key={colIndex}>{value !== undefined ? String(value) : '-'}</td>;
        })}
      </tr>
    );
  }, [headData, renderCell, showDeleteConfirmation, getImageUrl, deletingItems]);

  const renderNominalOptionRow = useCallback((item: INominalOptionTable, index: number) => {
    const isDeleting = deletingItems.has(item.id);
    
    return (
      <tr key={item.id ?? index} className={isDeleting ? classes.deleting : ''}>
        <td>{item.id}</td>
        <td>{item.denom}</td>
        <td><Badge
         content={item.name ?? '-'} 
         /></td>
        <td className="ltr">{formatCurrency(Number(item.price))}</td>
        <td>{item.sku_code ?? '-'}</td>
        <td>
          <Badge 
            content={item.isPopular ? 'Popular' : 'Regular'} 
          />
        </td>
        <td>{item.discount ? `${item.discount}%` : '-'}</td>
        <TableActions
          id={item.id}
          editPath={`/admin/products/nominal-options/${item.id}`}
          onDelete={showDeleteConfirmation}
        />
      </tr>
    );
  }, [showDeleteConfirmation, deletingItems]);

  const renderCustomerRow = useCallback((item: ICustomersTable, index: number) => {
    const isDeleting = deletingItems.has(item.id);
    
    return (
      <tr key={item.id ?? index} className={isDeleting ? classes.deleting : ''}>
        <td>{item.id}</td>
        <td>{item.username}</td>
        <td className="ltr">{item.email}</td>
        <TableActions
          id={item.id}
          editPath={`/admin/customers/${item.id}`}
          onDelete={showDeleteConfirmation}
        />
      </tr>
    );
  }, [showDeleteConfirmation, deletingItems]);

  // Optimized table body renderer with type guards
  const tableBody = useCallback((item: complex, index: number) => {
    if (!item) return null;
    
    // Type guards for better performance
    if ('email' in item && 'username' in item) {
      return renderCustomerRow(item as ICustomersTable, index);
    }
    
    if ('denom' in item && 'price' in item) {
      return renderNominalOptionRow(item as INominalOptionTable, index);
    }
    
    if ('slug' in item || 'category' in item) {
      return renderProductRow(item as IProductTable, index);
    }
    
    // Fallback for unknown types
    return (
      <tr key={index}>
        {headData?.map((_, colIndex) => <td key={colIndex}>-</td>)}
      </tr>
    );
  }, [headData, renderCustomerRow, renderNominalOptionRow, renderProductRow]);

  // Memoize table structure
  const tableContent = useMemo(() => (
    <div className={classes.table__wrapper}>
      <table className={limit ? classes.largeTable : classes.table}>
        {headData && (
          <thead>
            <tr>
              {headData.map((item, index) => (
                <th key={index}>{typeof item === 'object' ? item.label : t(item)}</th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {dataShow?.length > 0 ? (
            dataShow.map(tableBody)
          ) : (
            <tr>
              <td colSpan={headData?.length || 1} className={classes.no_data}>
                <div className={classes.no_data_content}>
                  <Icon icon="ph:database" width="48" height="48" />
                  <span>{t('noDataAvailable')}</span>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  ), [dataShow, headData, limit, t, tableBody]);

  // Memoized pagination
  const paginationContent = useMemo(() => {
    if (paginationData.pages <= 1) return null;
    
    return (
      <div className={classes.table__pagination}>
        <button
          className={`${classes.pagination_nav} ${currPage === 0 ? classes.disabled : ''}`}
          onClick={() => selectPage(currPage - 1)}
          disabled={currPage === 0}
          aria-label="Previous page"
        >
          <Icon icon="ph:caret-left" />
        </button>
        
        {paginationData.range.map((item) => (
          <button
            key={item}
            className={`${classes.table__pagination_item} ${currPage === item ? classes.active : ""}`}
            onClick={() => selectPage(item)}
            aria-label={`Page ${item + 1}`}
          >
            {item + 1}
          </button>
        ))}
        
        <button
          className={`${classes.pagination_nav} ${currPage === paginationData.pages - 1 ? classes.disabled : ''}`}
          onClick={() => selectPage(currPage + 1)}
          disabled={currPage === paginationData.pages - 1}
          aria-label="Next page"
        >
          <Icon icon="ph:caret-right" />
        </button>
      </div>
    );
  }, [paginationData, currPage, selectPage]);

  return (
    <div className={classes.container}>
      <Card>
        <div className={classes.wrapper}>
          {tableContent}
          {paginationContent}
        </div>
      </Card>
    </div>
  );
});

CustomTable.displayName = 'CustomTable';

export default CustomTable;