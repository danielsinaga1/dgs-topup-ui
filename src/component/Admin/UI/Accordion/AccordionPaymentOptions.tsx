import React, { useCallback, useState } from 'react';
import Accordion from 'react-bootstrap/Accordion';
import { Card, useAccordionButton } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import classes from './AccordionPaymentOptions.module.scss';

interface PaymentMethod {
  id: string | number;
  name: string;
  img: string;
  isActive?: boolean;
}

interface PaymentGroup {
  id: string | number;
  title: string;
  methods: PaymentMethod[];
}

interface AccordionPaymentOptionsProps {
  paymentMethods: PaymentGroup[];
  onSelectMethod?: (groupId: string | number, methodId: string | number) => void;
  selectedMethod?: { groupId: string | number; methodId: string | number } | null;
  initialActiveKey?: string;
}

const CustomToggle = ({ children, eventKey, callback }: { 
  children: React.ReactNode; 
  eventKey: string; 
  callback?: (eventKey: string) => void; 
}) => {
  const decoratedOnClick = useAccordionButton(
    eventKey,
    () => callback && callback(eventKey)
  );

  return (
    <div
      className={classes.accordion_header}
      onClick={decoratedOnClick}
    >
      {children}
      <span className={classes.toggle_icon}>
        <i className="fas fa-chevron-down"></i>
      </span>
    </div>
  );
};

const AccordionPaymentOptions: React.FC<AccordionPaymentOptionsProps> = ({
  paymentMethods,
  onSelectMethod,
  selectedMethod = null,
  initialActiveKey = "0"
}) => {
  const { t } = useTranslation();
  const [activeKey, setActiveKey] = useState<string>(initialActiveKey);
  
  const handleAccordionToggle = useCallback((key: string) => {
    setActiveKey(prevKey => prevKey === key ? '' : key);
  }, []);
  
  const handleMethodSelect = useCallback((groupId: string | number, methodId: string | number) => {
    if (onSelectMethod) {
      onSelectMethod(groupId, methodId);
    }
  }, [onSelectMethod]);
  
  const isMethodSelected = useCallback((groupId: string | number, methodId: string | number) => {
    return selectedMethod && 
           selectedMethod.groupId === groupId && 
           selectedMethod.methodId === methodId;
  }, [selectedMethod]);

  return (
    <div className={classes.accordion_payment_container}>
      {paymentMethods.map((group, index) => (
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
              >
                {t(group.title)}
              </CustomToggle>
            </Card.Header>
            
            <Accordion.Collapse eventKey={index.toString()}>
              <Card.Body className={classes.card_body}>
                <div className="row">
                  {group.methods.map((method) => (
                    <div className="col-lg-6 mt-3" key={method.id}>
                      <div 
                        className={`${classes.method_item} ${isMethodSelected(group.id, method.id) ? classes.selected : ''} ${!method.isActive ? classes.disabled : ''}`}
                        onClick={() => method.isActive !== false && handleMethodSelect(group.id, method.id)}
                      >
                        <div className={classes.method_content}>
                          <div className={classes.method_icon}>
                            <img
                              src={method.img}
                              alt={method.name}
                              loading="lazy"
                              className={classes.method_image}
                            />
                          </div>
                          <div className={classes.method_name}>
                            {t(method.name)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card.Body>
            </Accordion.Collapse>
            
            <Card.Footer className={classes.card_footer}>
              <ul className={classes.methods_preview}>
                {group.methods.slice(0, 4).map((method) => (
                  <li key={method.id} className={classes.method_preview_item}>
                    <img
                      src={method.img}
                      alt={method.name}
                      className={classes.preview_image}
                      loading="lazy"
                    />
                    <span className={classes.preview_name}>{t(method.name)}</span>
                  </li>
                ))}
                {group.methods.length > 4 && (
                  <li className={classes.more_methods}>
                    +{group.methods.length - 4} {t('more')}
                  </li>
                )}
              </ul>
            </Card.Footer>
          </Card>
        </Accordion>
      ))}
    </div>
  );
};

export default React.memo(AccordionPaymentOptions);