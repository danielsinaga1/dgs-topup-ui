import React, { useCallback, useState, useMemo } from 'react';
import Accordion from 'react-bootstrap/Accordion';
import { Card, useAccordionButton } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
import classes from './AccordionPaymentOptions.module.scss';

interface PaymentMethod {
  id: string | number;
  name: string;
  img: string;
  isActive?: boolean;
  fee?: number; // Added fee property
  feeType?: 'fixed' | 'percentage'; // Added fee type
  description?: string; // Added description
  processingTime?: string; // Added processing time
  minAmount?: number; // Added minimum amount
  maxAmount?: number; // Added maximum amount
}

interface PaymentGroup {
  id: string | number;
  title: string;
  description?: string;
  methods: PaymentMethod[];
  icon?: string; // Added icon for group
} 

interface AccordionPaymentOptionsProps {
  paymentMethods: PaymentGroup[];
  onSelectMethod?: (groupId: string | number, methodId: string | number) => void;
  selectedMethod?: { groupId: string | number; methodId: string | number } | null;
  initialActiveKey?: string;
  transactionAmount?: number; // Added to calculate fees
  disabled?: boolean;
  showFees?: boolean;
  showProcessingTime?: boolean;
  compactView?: boolean;
}

// Currency formatter
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

// Calculate fee based on method configuration
const calculateFee = (method: PaymentMethod, amount: number): number => {
  if (!method.fee) return 0;
  
  if (method.feeType === 'percentage') {
    return Math.round(amount * (method.fee / 100));
  }
  
  return method.fee; // Fixed fee
};

// Memoized CustomToggle component
const CustomToggle = React.memo<{ 
  children: React.ReactNode; 
  eventKey: string; 
  callback?: (eventKey: string) => void;
  isExpanded: boolean;
  disabled?: boolean;
}>(({ children, eventKey, callback, isExpanded, disabled = false }) => {
  const decoratedOnClick = useAccordionButton(
    eventKey,
    () => !disabled && callback && callback(eventKey)
  );

  return (
    <div
      className={`${classes.accordion_header} ${disabled ? classes.disabled : ''}`}
      onClick={decoratedOnClick}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-expanded={isExpanded}
      onKeyDown={(e) => {
        if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          // decoratedOnClick();
        }
      }}
    >
      {children}
      <span className={`${classes.toggle_icon} ${isExpanded ? classes.expanded : ''}`}>
        <Icon icon="ph:caret-down" width="20" height="20" />
      </span>
    </div>
  );
});

CustomToggle.displayName = 'CustomToggle';

// Memoized PaymentMethodItem component
const PaymentMethodItem = React.memo<{
  method: PaymentMethod;
  groupId: string | number;
  isSelected: boolean | null;
  onSelect: (groupId: string | number, methodId: string | number) => void;
  transactionAmount: number;
  showFees: boolean;
  showProcessingTime: boolean;
  disabled: boolean;
}>(({ method, groupId, isSelected, onSelect, transactionAmount, showFees, showProcessingTime, disabled }) => {
  const { t } = useTranslation();
  
  const fee = useMemo(() => calculateFee(method, transactionAmount), [method, transactionAmount]);
  const totalAmount = useMemo(() => transactionAmount + fee, [transactionAmount, fee]);
  
  const isMethodDisabled = Boolean(
    disabled ||
    method.isActive === false ||
    (method.minAmount && transactionAmount < method.minAmount) ||
    (method.maxAmount && transactionAmount > method.maxAmount)
  );

  const handleSelect = useCallback(() => {
    if (!isMethodDisabled) {
      onSelect(groupId, method.id);
    }
  }, [isMethodDisabled, onSelect, groupId, method.id]);

  const methodClasses = useMemo(() => {
    const baseClasses = [classes.method_item];
    if (isSelected) baseClasses.push(classes.selected);
    if (isMethodDisabled) baseClasses.push(classes.disabled);
    return baseClasses.join(' ');
  }, [isSelected, isMethodDisabled]);

  return (
    <div 
      className={methodClasses}
      onClick={handleSelect}
      role="radio"
      aria-disabled={isMethodDisabled}
      tabIndex={isMethodDisabled ? -1 : 0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleSelect();
        }
      }}
    >
      <div className={classes.method_content}>
        <div className={classes.method_icon}>
          <img
            src={method.img}
            alt={method.name}
            loading="lazy"
            className={classes.method_image}
            onError={(e) => {
              e.currentTarget.src = '/images/payment-fallback.png';
            }}
          />
        </div>
        
        <div className={classes.method_info}>
          <div className={classes.method_name}>
            {t(method.name)}
          </div>
          
          {method.description && (
            <div className={classes.method_description}>
              {t(method.description)}
            </div>
          )}
          
          {showProcessingTime && method.processingTime && (
            <div className={classes.processing_time}>
              <Icon icon="ph:clock" width="16" height="16" />
              {t(method.processingTime)}
            </div>
          )}
          
          {/* Amount limits */}
          {(method.minAmount || method.maxAmount) && (
            <div className={classes.amount_limits}>
              <Icon icon="ph:info" width="16" height="16" />
              {method.minAmount && method.maxAmount ? (
                `${formatCurrency(method.minAmount)} - ${formatCurrency(method.maxAmount)}`
              ) : method.minAmount ? (
                `Min: ${formatCurrency(method.minAmount)}`
              ) : (
                `Max: ${formatCurrency(method.maxAmount!)}`
              )}
            </div>
          )}
        </div>
        
        {/* Fee and Total Display */}
        {showFees && (
          <div className={classes.method_pricing}>
            {fee > 0 ? (
              <>
                <div className={classes.fee_amount}>
                  <span className={classes.fee_label}>{t('Fee')}</span>
                  <span className={classes.fee_value}>
                    {method.feeType === 'percentage' ? 
                      `${method.fee}% (${formatCurrency(fee)})` : 
                      formatCurrency(fee)
                    }
                  </span>
                </div>
                <div className={classes.total_amount}>
                  <span className={classes.total_label}>{t('Total')}</span>
                  <span className={classes.total_value}>{formatCurrency(totalAmount)}</span>
                </div>
              </>
            ) : (
              <div className={classes.no_fee}>
                <Icon icon="ph:check-circle" width="16" height="16" />
                {t('No Fee')}
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Selection indicator */}
      {isSelected && (
        <div className={classes.selection_indicator}>
          <Icon icon="ph:check-circle-fill" width="20" height="20" />
        </div>
      )}
    </div>
  );
});

PaymentMethodItem.displayName = 'PaymentMethodItem';

const AccordionPaymentOptions: React.FC<AccordionPaymentOptionsProps> = ({
  paymentMethods,
  onSelectMethod,
  selectedMethod = null,
  initialActiveKey = "0",
  transactionAmount = 0,
  disabled = false,
  showFees = true,
  showProcessingTime = true,
  compactView = false
}) => {
  const { t } = useTranslation();
  const [activeKey, setActiveKey] = useState<string>(initialActiveKey);
  
  const handleAccordionToggle = useCallback((key: string) => {
    setActiveKey(prevKey => prevKey === key ? '' : key);
  }, []);
  
  const handleMethodSelect = useCallback((groupId: string | number, methodId: string | number) => {
    if (!disabled && onSelectMethod) {
      onSelectMethod(groupId, methodId);
    }
  }, [onSelectMethod, disabled]);
  
  const isMethodSelected = useCallback((groupId: string | number, methodId: string | number) => {
    return selectedMethod && 
           selectedMethod.groupId === groupId && 
           selectedMethod.methodId === methodId;
  }, [selectedMethod]);

  // Memoized available methods count
  const getAvailableMethodsCount = useCallback((methods: PaymentMethod[]) => {
    return methods.filter(method => 
      method.isActive !== false && 
      (!method.minAmount || transactionAmount >= method.minAmount) &&
      (!method.maxAmount || transactionAmount <= method.maxAmount)
    ).length;
  }, [transactionAmount]);

  return (
    <div className={`${classes.accordion_payment_container} ${compactView ? classes.compact : ''}`}>
      {paymentMethods.map((group, index) => {
        const availableCount = getAvailableMethodsCount(group.methods);
        const isExpanded = activeKey === index.toString();
        
        return (
          <Accordion 
            key={group.id || index} 
            activeKey={activeKey} 
            className={classes.payment_accordion}
          >
            <Card className={classes.payment_card}>
              <Card.Header className={classes.card_header}>
                <CustomToggle 
                  eventKey={index.toString()} 
                  callback={handleAccordionToggle}
                  isExpanded={isExpanded}
                  disabled={disabled || availableCount === 0}
                >
                  <div className={classes.header_content}>
                    <div className={classes.header_main}>
                      {group.icon && (
                        <Icon icon={group.icon} width="24" height="24" className={classes.group_icon} />
                      )}
                      <div className={classes.header_text}>
                        <span className={classes.group_title}>{t(group.title)}</span>
                        {group.description && (
                          <span className={classes.group_description}>{t(group.description)}</span>
                        )}
                      </div>
                    </div>
                    
                    <div className={classes.header_meta}>
                      <span className={classes.methods_count}>
                        {availableCount}/{group.methods.length} {t('available')}
                      </span>
                    </div>
                  </div>
                </CustomToggle>
              </Card.Header>
              
              <Accordion.Collapse eventKey={index.toString()}>
                <Card.Body className={classes.card_body}>
                  {availableCount === 0 ? (
                    <div className={classes.no_methods}>
                      <Icon icon="ph:warning-circle" width="48" height="48" />
                      <p>{t('No payment methods available for this amount')}</p>
                    </div>
                  ) : (
                    <motion.div
                      className={`row ${compactView ? 'row-cols-1' : 'row-cols-lg-2'}`}
                      initial="hidden"
                      animate="visible"
                      variants={{
                        hidden: {},
                        visible: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } }
                      }}
                    >
                      {group.methods.map((method) => (
                        <motion.div
                          className="col mt-3"
                          key={method.id}
                          variants={{
                            hidden: { opacity: 0, y: 12 },
                            visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } }
                          }}
                        >
                          <PaymentMethodItem
                            method={method}
                            groupId={group.id}
                            isSelected={isMethodSelected(group.id, method.id)}
                            onSelect={handleMethodSelect}
                            transactionAmount={transactionAmount}
                            showFees={showFees}
                            showProcessingTime={showProcessingTime}
                            disabled={disabled}
                          />
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </Card.Body>
              </Accordion.Collapse>
              
              <Card.Footer className={classes.card_footer}>
                <div className={classes.methods_preview}>
                  {group.methods.slice(0, compactView ? 3 : 4).map((method) => (
                    <div key={method.id} className={classes.method_preview_item}>
                      <img
                        src={method.img}
                        alt={method.name}
                        className={classes.preview_image}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = '/images/payment-fallback.png';
                        }}
                      />
                      <span className={classes.preview_name}>{t(method.name)}</span>
                      {showFees && method.fee && (
                        <span className={classes.preview_fee}>
                          {method.feeType === 'percentage' ? `${method.fee}%` : formatCurrency(method.fee)}
                        </span>
                      )}
                    </div>
                  ))}
                  {group.methods.length > (compactView ? 3 : 4) && (
                    <div className={classes.more_methods}>
                      <Icon icon="ph:dots-three" width="20" height="20" />
                      +{group.methods.length - (compactView ? 3 : 4)} {t('more')}
                    </div>
                  )}
                </div>
              </Card.Footer>
            </Card>
          </Accordion>
        )
      })}
      
      {/* Summary */}
      {selectedMethod && showFees && transactionAmount > 0 && (
        <div className={classes.payment_summary}>
          <div className={classes.summary_header}>
            <Icon icon="ph:receipt" width="20" height="20" />
            {t('Payment Summary')}
          </div>
          <div className={classes.summary_content}>
            <div className={classes.summary_row}>
              <span>{t('Subtotal')}</span>
              <span>{formatCurrency(transactionAmount)}</span>
            </div>
            {(() => {
              const selectedGroup = paymentMethods.find(g => g.id === selectedMethod.groupId);
              const selectedMethodObj = selectedGroup?.methods.find(m => m.id === selectedMethod.methodId);
              const fee = selectedMethodObj ? calculateFee(selectedMethodObj, transactionAmount) : 0;
              
              return (
                <>
                  <div className={classes.summary_row}>
                    <span>{t('Payment Fee')}</span>
                    <span>{fee > 0 ? formatCurrency(fee) : t('Free')}</span>
                  </div>
                  <div className={`${classes.summary_row} ${classes.total}`}>
                    <span>{t('Total Payment')}</span>
                    <span>{formatCurrency(transactionAmount + fee)}</span>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

export default React.memo(AccordionPaymentOptions);