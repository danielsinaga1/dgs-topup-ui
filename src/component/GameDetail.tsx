import React, { useReducer, useMemo, useCallback, useRef } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { HeaderMenu } from "./HomePage/Header/HeaderMenu";
import { Footer } from "./HomePage/Footer/Footer";
import { gameData, simplifiedPaymentMethods, paymentMethods } from './data';
import AccordionPaymentOptions from './Admin/UI/Accordion/AccordionPaymentOptions';
import PaymentMethodItem from './Admin/UI/ReusableComponents/PaymentMethodItem';
import NominalOption from './Admin/UI/ReusableComponents/NominalOption';
import FormSection from './Admin/UI/ReusableComponents/FormSection';
import InputField from './Admin/UI/ReusableComponents/InputField';
import classes from './GameDetail.module.scss';

// Action types as a readonly const enum for better TypeScript support and performance
const enum ActionType {
  UPDATE_FIELD = 'UPDATE_FIELD',
  SELECT_NOMINAL = 'SELECT_NOMINAL',
  SELECT_PAYMENT = 'SELECT_PAYMENT',
  RESET_FORM = 'RESET_FORM',
  BATCH_UPDATE = 'BATCH_UPDATE'
}

// TypeScript interfaces with strict typing
export interface FormState {
  email: string;
  userId: string;
  serverId: string;
  selectedNominal: string | number | null;
  selectedPayment: string | number | null;
}

// More specific action types using discriminated union
export type FormAction = 
  | { type: ActionType.UPDATE_FIELD; name: keyof FormState; value: string }
  | { type: ActionType.SELECT_NOMINAL; nominalId: string | number | null }
  | { type: ActionType.SELECT_PAYMENT; paymentId: string | number | null }
  | { type: ActionType.RESET_FORM }
  | { type: ActionType.BATCH_UPDATE; updates: Partial<FormState> };

export interface NominalOption {
  id: string | number;
  diamonds: number | string;
  price: number | string;
  discount?: number;
  isPopular?: boolean;
}

export interface PaymentMethod {
  id: string | number;
  name: string;
  icon: string;
  isActive?: boolean;
}

export interface GameItem {
  id: number;
  name: string;
  imgSrc: string;
  description?: string;
  category?: string;
  publisher?: string;
  releaseDate?: string;
  nominalOptions: NominalOption[];
  paymentMethods?: PaymentMethod[];
}

// Action creators
export const formActions = {
  updateField: (name: keyof FormState, value: string): FormAction => ({
    type: ActionType.UPDATE_FIELD,
    name,
    value
  }),
  
  selectNominal: (nominalId: string | number | null): FormAction => ({
    type: ActionType.SELECT_NOMINAL,
    nominalId
  }),
  
  selectPayment: (paymentId: string | number | null): FormAction => ({
    type: ActionType.SELECT_PAYMENT,
    paymentId
  }),
  
  resetForm: (): FormAction => ({
    type: ActionType.RESET_FORM
  }),
  
  batchUpdate: (updates: Partial<FormState>): FormAction => ({
    type: ActionType.BATCH_UPDATE,
    updates
  })
};

// Initial state
export const initialFormState: FormState = {
  email: "",
  userId: "",
  serverId: "",
  selectedNominal: null,
  selectedPayment: null
};

// Improved reducer function with better type safety
export const formReducer = (state: FormState, action: FormAction): FormState => {
  switch (action.type) {
    case ActionType.UPDATE_FIELD:
      return { 
        ...state, 
        [action.name]: action.value 
      };
      
    case ActionType.SELECT_NOMINAL:
      return { 
        ...state, 
        selectedNominal: action.nominalId 
      };
      
    case ActionType.SELECT_PAYMENT:
      return { 
        ...state, 
        selectedPayment: action.paymentId 
      };
      
    case ActionType.RESET_FORM:
      return initialFormState;
      
    case ActionType.BATCH_UPDATE:
      return { 
        ...state, 
        ...action.updates 
      };
      
    default:
      return state;
  }
};

// Type guard to validate the form state
export const isValidFormState = (formState: FormState): boolean => {
  const { email, userId, serverId, selectedNominal, selectedPayment } = formState;
  
  // Email validation with regex
  const isEmailValid = /\S+@\S+\.\S+/.test(email);
  
  // All fields must be filled and valid
  return (
    isEmailValid &&
    userId.trim() !== "" &&
    serverId.trim() !== "" &&
    selectedNominal !== null &&
    selectedPayment !== null
  );
};

// Helper function to extract form errors
export const getFormErrors = (formState: FormState): Record<string, string> => {
  const errors: Record<string, string> = {};
  const { email, userId, serverId, selectedNominal, selectedPayment } = formState;
  
  if (!email) {
    errors.email = "Email harus diisi";
  } else if (!/\S+@\S+\.\S+/.test(email)) {
    errors.email = "Format email tidak valid";
  }
  
  if (!userId) {
    errors.userId = "User ID harus diisi";
  }
  
  if (!serverId) {
    errors.serverId = "Server ID harus diisi";
  }
  
  if (!selectedNominal) {
    errors.selectedNominal = "Nominal harus dipilih";
  }
  
  if (!selectedPayment) {
    errors.selectedPayment = "Metode pembayaran harus dipilih";
  }
  
  return errors;
};

// Serialization helpers for form state
export const serializeFormState = (state: FormState): string => {
  return JSON.stringify(state);
};

export const deserializeFormState = (serialized: string): FormState => {
  try {
    const parsed = JSON.parse(serialized);
    // Ensure the parsed object conforms to the FormState interface
    return {
      email: parsed.email || "",
      userId: parsed.userId || "",
      serverId: parsed.serverId || "",
      selectedNominal: parsed.selectedNominal || null,
      selectedPayment: parsed.selectedPayment || null
    };
  } catch (e) {
    // If parsing fails, return the initial state
    return initialFormState;
  }
};

// Separate GameInfo component for better code organization
const GameInfo: React.FC<{ game: GameItem }> = ({ game }) => {
  const { t } = useTranslation();
  
  return (
    <div className="col-lg-4 mt-2 mb-2" id="product">
      <section className={classes.product_info}>
        <div className={classes.product_banner_container}>
          <img src={game.imgSrc} alt={game.name} className={classes.product_banner} />
        </div>
        <div className={classes.product_desc_container}>
          <h3>{game.name}</h3>
          <span className={classes.strip_primary}></span>
          <div className={classes.product_desc_details}>
            <span className={classes.text_muted}>{t("Proses Otomatis")}</span>
            <p>{t("Top Up")} {game.name}</p>
            <p>{t("Metode Pembayaran")}</p>
            <p>{t("Proses Fast 3 Detik Setelah Pembayaran")}</p>
          </div>
        </div>
      </section>
    </div>
  );
};

// Main GameDetail component
const GameDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  
  // Refs for form fields with imperative access
  const emailRef = useRef<any>(null);
  const userIdRef = useRef<any>(null);
  const serverIdRef = useRef<any>(null);
  
  // Game data processing with useMemo
  const numericId = useMemo(() => parseInt(id || "0", 10), [id]);
  const game = useMemo<GameItem | undefined>(
    () => gameData.find(game => game.id === numericId), 
    [numericId]
  );

  const [formData, dispatch] = useReducer(formReducer, initialFormState);

  // Event handlers with useCallback
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    dispatch(formActions.updateField(name as keyof FormState, value));
  }, []);

  const handleNominalSelect = useCallback((nominalId: string | number) => {
    dispatch(formActions.selectNominal(nominalId));
  }, []);

  const handlePaymentSelect = useCallback((paymentId: string | number) => {
    dispatch(formActions.selectPayment(paymentId));
  }, []);
  
  const handleResetForm = useCallback(() => {
    dispatch(formActions.resetForm());
  }, []);

  // Form validation and submission
  const validateForm = useCallback((): string[] => {
    const errors: string[] = [];
    
    // Validate with ref methods when possible
    if (!emailRef.current?.isValid()) {
      errors.push(t("Email harus diisi dengan format yang benar"));
    }
    
    if (!userIdRef.current?.value) {
      errors.push(t("User ID harus diisi"));
    }
    
    if (!serverIdRef.current?.value) {
      errors.push(t("Server ID harus diisi"));
    }
    
    if (!formData.selectedNominal) {
      errors.push(t("Nominal harus dipilih"));
    }
    
    if (!formData.selectedPayment) {
      errors.push(t("Metode pembayaran harus dipilih"));
    }
    
    return errors;
  }, [formData, t]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    
    const errors = validateForm();
    
    if (errors.length > 0) {
      alert(`${t("Silakan perbaiki formulir")}:\n${errors.join('\n')}`);
      return;
    }
    
    // Collect form data from refs and state
    const formPayload = {
      email: emailRef.current?.value,
      userId: userIdRef.current?.value,
      serverId: serverIdRef.current?.value,
      selectedNominal: formData.selectedNominal,
      selectedPayment: formData.selectedPayment
    };
    
    // Process purchase
    console.log("Form data:", formPayload);
    alert(t("Pembelian berhasil dikonfirmasi!"));
    
    // Reset form after successful submission
    handleResetForm();
  }, [formData, validateForm, t, handleResetForm]);

  // Early return with better error handling
  if (!game) {
    return (
      <div className={classes.error_container}>
        <HeaderMenu />
        <div className="container text-center py-5">
          <h2>{t("Game tidak ditemukan!")}</h2>
          <p>{t("ID game yang Anda cari tidak tersedia.")}</p>
        </div>
        <Footer />
      </div>
    );
  }

  // Payment method selection handler for accordion
  const handleAccordionPaymentSelect = useCallback((methodId: string | number) => {
    dispatch(formActions.selectPayment(methodId));
  }, []);
  
  // Create a structure for selectedMethod prop
  const selectedMethodObject = formData.selectedPayment ? {
    groupId: "", // We don't track the group ID in this implementation
    methodId: formData.selectedPayment
  } : null;

  return (
    <>
      <HeaderMenu />
      <div className={classes.wrapper}>
        <div className="container">
          <div className="row">
            <GameInfo game={game} />
            
            <div className="col-lg-8 mt-2 mb-2" id="purchase-form">
              <form onSubmit={handleSubmit}>
                <InputField
                  ref={emailRef}
                  label="Alamat Email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="youremail@gmail.com"
                  required
                  errorMessage="Format email tidak valid"
                />

                <FormSection title={t("Masukkan User ID")}>
                  <div className={classes.user_data_container}>
                    <InputField
                      ref={userIdRef}
                      label=""
                      type="number"
                      name="userId"
                      value={formData.userId}
                      onChange={handleInputChange}
                      placeholder={t("Masukkan ID")}
                      required
                    />
                    <InputField
                      ref={serverIdRef}
                      label=""
                      type="number"
                      name="serverId"
                      value={formData.serverId}
                      onChange={handleInputChange}
                      placeholder={t("Masukkan Server")}
                      required
                    />
                  </div>
                </FormSection>

                <FormSection title={t("Pilih Nominal")}>
                  <div className="row row-cols-2">
                    {game.nominalOptions.map(option => (
                      <NominalOption
                        key={option.id}
                        option={option}
                        onSelect={handleNominalSelect}
                        valueLabel={t("Diamonds")}
                      />
                    ))}
                  </div>
                </FormSection>

                <FormSection title={t("Pilih Pembayaran")}>
                  <div className={classes.payment_row}>
                    {simplifiedPaymentMethods.map(method => (
                      <PaymentMethodItem
                        key={method.id}
                        option={method}
                        onSelect={handlePaymentSelect}
                        isSelected={formData.selectedPayment}
                      />
                    ))}
                  </div>

                  <AccordionPaymentOptions 
                    paymentMethods={paymentMethods}
                    onSelectMethod={handleAccordionPaymentSelect}
                    selectedMethod={selectedMethodObject}
                  />
                </FormSection>

                <section className={`${classes.form_section_container} ${classes.clear}`}>
                  <div className={classes.actions_container}>
                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="btn btn-outline-secondary me-2"
                    >
                      <i className="fas fa-undo"></i> {t("Reset")}
                    </button>
                    
                    <button 
                      type="submit" 
                      className="btn btn-primary"
                    >
                      <i className="fas fa-cart-arrow-down"></i> {t("Order Now")}
                    </button>
                  </div>
                </section>
              </form>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default React.memo(GameDetail);