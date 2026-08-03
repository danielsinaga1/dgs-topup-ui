import React, { useReducer, useMemo, useCallback, useRef, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { Icon } from "@iconify/react";
import { api } from "../api/apiClient";

import { gameData, paymentMethods } from './data';
import AccordionPaymentOptions from './Admin/UI/Accordion/AccordionPaymentOptions';
import NominalOption from './Admin/UI/ReusableComponents/NominalOption';
import FormSection from './Admin/UI/ReusableComponents/FormSection';
import InputField from './Admin/UI/ReusableComponents/InputField';
import classes from './GameDetail.module.scss';
import GameBanner from "./GameBanner";
import Footer from "./HomePage/Footer/Footer";
import HeaderMenu from "./HomePage/Header/HeaderMenu";
import { INominalOptionTable } from "../interfaces/Itable";

// API Configuration
const API_CONFIG = {
  ENDPOINTS: {
    NOMINAL_OPTIONS: "/api/nominal-options",
    ORDERS: "/api/orders"
  }
} as const;

// Action Types - using enum for better type safety
enum ActionTypes {
  UPDATE_FIELD = 'UPDATE_FIELD',
  SELECT_NOMINAL = 'SELECT_NOMINAL',
  SELECT_PAYMENT = 'SELECT_PAYMENT',
  SET_SELECTED_PRICE = 'SET_SELECTED_PRICE',
  RESET_FORM = 'RESET_FORM',
  SET_LOADING = 'SET_LOADING',
  SET_ERROR = 'SET_ERROR',
  SET_NOMINAL_OPTIONS = 'SET_NOMINAL_OPTIONS'
}

// Enhanced TypeScript interfaces
export interface FormState {
  email: string;
  userId: string;
  serverId: string;
  selectedNominal: string | number | null;
  selectedPayment: { groupId: string | number; methodId: string | number } | null;
  selectedPrice: number; // Add selected price to state
}

export interface AppState {
  form: FormState;
  nominalOptions: INominalOptionTable[];
  isLoading: boolean;
  error: string | null;
}

export type FormAction = 
  | { type: ActionTypes.UPDATE_FIELD; name: keyof FormState; value: string }
  | { type: ActionTypes.SELECT_NOMINAL; nominalId: string | number | null }
  | { type: ActionTypes.SELECT_PAYMENT; payment: { groupId: string | number; methodId: string | number } | null }
  | { type: ActionTypes.SET_SELECTED_PRICE; price: number }
  | { type: ActionTypes.RESET_FORM }
  | { type: ActionTypes.SET_LOADING; isLoading: boolean }
  | { type: ActionTypes.SET_ERROR; error: string | null }
  | { type: ActionTypes.SET_NOMINAL_OPTIONS; options: INominalOptionTable[] };

export interface PaymentMethod {
  id: string | number;
  name: string;
  img: string;
  icon?: string;
  isActive?: boolean;
  fee?: number;
  feeType?: 'fixed' | 'percentage';
  description?: string;
  processingTime?: string;
  minAmount?: number;
  maxAmount?: number;
}

export interface PaymentGroup {
  id: string | number;
  title: string;
  description?: string;
  methods: PaymentMethod[];
  icon?: string;
}

// Updated GameItem interface
export interface GameItem {
  id: number;
  name: string;
  imgSrc: string;
  description?: string;
  publisher?: string;
  category?: string;
  isActive?: boolean;
  nominalOptions?: INominalOptionTable[];
  paymentMethods?: PaymentMethod[];
  [key: string]: any;
}

export interface PaymentSummary {
  title: string;
  subtitle: string;
  price: number;
  qty: number;
  fee: number;
  total: number;
  img: string;
  paymentMethodName?: string;
  paymentFeeType?: string;
}

export interface RatingData {
  score: number;
  totalRatings: string;
  reviews: Array<{
    name: string;
    rating: number;
    comment: string;
  }>;
}

// Constants
const FEE_PERCENTAGE = 0.05;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Helper function to calculate payment fee
const calculatePaymentFee = (method: PaymentMethod | undefined, amount: number): number => {
  if (!method?.fee) return 0;
  
  if (method.feeType === 'percentage') {
    return Math.round(amount * (method.fee / 100));
  }
  
  return method.fee; // Fixed fee
};

// Helper function to find payment method
const findPaymentMethod = (
  paymentGroups: PaymentGroup[], 
  groupId: string | number, 
  methodId: string | number
): PaymentMethod | undefined => {
  const group = paymentGroups.find(g => g.id === groupId);
  return group?.methods.find(m => m.id === methodId);
};

// Initial states
const initialFormState: FormState = {
  email: "",
  userId: "",
  serverId: "",
  selectedNominal: null,
  selectedPayment: null,
  selectedPrice: 0
};

const initialAppState: AppState = {
  form: initialFormState,
  nominalOptions: [],
  isLoading: false,
  error: null
};

// Memoized currency formatter
const formatCurrency = (() => {
  const formatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });
  return (amount: number): string => formatter.format(amount);
})();

// Action creators
export const formActions = {
  updateField: (name: keyof FormState, value: string): FormAction => ({
    type: ActionTypes.UPDATE_FIELD, 
    name, 
    value
  }),
  
  selectNominal: (nominalId: string | number | null): FormAction => ({
    type: ActionTypes.SELECT_NOMINAL, 
    nominalId
  }),
  
  selectPayment: (payment: { groupId: string | number; methodId: string | number } | null): FormAction => ({
    type: ActionTypes.SELECT_PAYMENT, 
    payment
  }),
  
  setSelectedPrice: (price: number): FormAction => ({
    type: ActionTypes.SET_SELECTED_PRICE,
    price
  }),
  
  resetForm: (): FormAction => ({ 
    type: ActionTypes.RESET_FORM 
  }),
  
  setLoading: (isLoading: boolean): FormAction => ({
    type: ActionTypes.SET_LOADING,
    isLoading
  }),
  
  setError: (error: string | null): FormAction => ({
    type: ActionTypes.SET_ERROR,
    error
  }),
  
  setNominalOptions: (options: INominalOptionTable[]): FormAction => ({
    type: ActionTypes.SET_NOMINAL_OPTIONS,
    options
  })
};

// Enhanced reducer
export const appReducer = (state: AppState, action: FormAction): AppState => {
  switch (action.type) {
    case ActionTypes.UPDATE_FIELD:
      return {
        ...state,
        form: {
          ...state.form,
          [action.name]: action.value
        }
      };
      
    case ActionTypes.SELECT_NOMINAL:
      return {
        ...state,
        form: {
          ...state.form,
          selectedNominal: action.nominalId
        }
      };
      
    case ActionTypes.SELECT_PAYMENT:
      return {
        ...state,
        form: {
          ...state.form,
          selectedPayment: action.payment
        }
      };
      
    case ActionTypes.SET_SELECTED_PRICE:
      return {
        ...state,
        form: {
          ...state.form,
          selectedPrice: action.price
        }
      };
      
    case ActionTypes.RESET_FORM:
      return {
        ...state,
        form: initialFormState
      };
      
    case ActionTypes.SET_LOADING:
      return {
        ...state,
        isLoading: action.isLoading
      };
      
    case ActionTypes.SET_ERROR:
      return {
        ...state,
        error: action.error
      };
      
    case ActionTypes.SET_NOMINAL_OPTIONS:
      return {
        ...state,
        nominalOptions: action.options
      };
      
    default:
      return state;
  }
};

// Validation functions
export const validateEmail = (email: string): boolean => EMAIL_REGEX.test(email);

export const validateForm = (formState: FormState): string[] => {
  const errors: string[] = [];
  const { email, userId, serverId, selectedNominal, selectedPayment } = formState;
  
  if (!email.trim()) {
    errors.push("Email harus diisi");
  } else if (!validateEmail(email)) {
    errors.push("Format email tidak valid");
  }
  
  if (!userId.trim()) errors.push("User ID harus diisi");
  if (!serverId.trim()) errors.push("Server ID harus diisi");
  if (!selectedNominal) errors.push("Nominal harus dipilih");
  if (!selectedPayment) errors.push("Metode pembayaran harus dipilih");
  
  return errors;
};

// Enhanced GameInfo component with payment integration
const GameInfo: React.FC<{ 
  game: GameItem; 
  selectedPrice: number; 
  selectedPaymentMethod: PaymentMethod | undefined;
  paymentGroups: PaymentGroup[];
}> = React.memo(({ game, selectedPrice, selectedPaymentMethod }) => {
  const { t } = useTranslation();

  const paymentSummary: PaymentSummary = useMemo(() => {
    // Calculate payment fee based on selected method
    const paymentFee = calculatePaymentFee(selectedPaymentMethod, selectedPrice);
    
    // Base fee (your existing logic)
    const baseFee = Math.round(selectedPrice * FEE_PERCENTAGE);
    
    // Total fee includes both base fee and payment method fee
    const totalFee = baseFee + paymentFee;
    
    return {
      title: game.name,
      subtitle: game.description || "Top up game dengan mudah",
      price: selectedPrice,
      qty: 1,
      fee: totalFee,
      total: selectedPrice + totalFee,
      img: game.imgSrc,
      paymentMethodName: selectedPaymentMethod?.name,
      paymentFeeType: selectedPaymentMethod?.feeType
    };
  }, [game.name, game.description, game.imgSrc, selectedPrice, selectedPaymentMethod]);

  const ratingData: RatingData = useMemo(() => ({
    score: 4.99,
    totalRatings: "18.75rb",
    reviews: [
      { name: "Ahmad R.", rating: 5, comment: "Proses cepat dan aman, recommended!" },
      { name: "Siti M.", rating: 5, comment: "Top up berhasil dalam hitungan detik" },
      { name: "Budi S.", rating: 4, comment: "Pelayanan bagus, harga kompetitif" }
    ]
  }), []);

  // Memoized star renderer
  const renderStars = useCallback((count: number) => 
    Array.from({ length: count }, (_, index) => (
      <span key={index} className={classes.star}>⭐</span>
    )), []
  );

  // Calculate fee breakdown
  const feeBreakdown = useMemo(() => {
    const baseFee = Math.round(selectedPrice * FEE_PERCENTAGE);
    const paymentFee = calculatePaymentFee(selectedPaymentMethod, selectedPrice);
    
    return {
      baseFee,
      paymentFee,
      total: baseFee + paymentFee
    };
  }, [selectedPrice, selectedPaymentMethod]);

  return (
    <div className="col-lg-4 mt-2 mb-2" id="product">
      <section className={classes.product_info}>
        {/* Payment Summary Card */}
        <div className={classes.payment_summary_card}>
          <div className={classes.summary_header}>
            <img 
              src={paymentSummary.img} 
              alt={paymentSummary.title}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.src = '/images/default-game.png';
              }}
            />
            <div>
              <div className={classes.summary_title}>{paymentSummary.title}</div>
              <div className={classes.summary_subtitle}>{paymentSummary.subtitle}</div>
            </div>
          </div>
          
          <div className={classes.summary_row}>
            <span>{t("Item Price")}</span>
            <span>{formatCurrency(paymentSummary.price)}</span>
          </div>
          
          <div className={classes.summary_row}>
            <span>{t("Quantity")}</span>
            <span>{paymentSummary.qty}</span>
          </div>
          
          {/* Fee Breakdown */}
          <div className={classes.fee_breakdown}>
            <div className={classes.summary_row}>
              <span>{t("Platform Fee")}</span>
              <span>{formatCurrency(feeBreakdown.baseFee)}</span>
            </div>
            
            {selectedPaymentMethod && feeBreakdown.paymentFee > 0 && (
              <div className={classes.summary_row}>
                <span>
                  {t("Payment Fee")} ({paymentSummary.paymentMethodName})
                  {selectedPaymentMethod.feeType === 'percentage' && (
                    <small> - {selectedPaymentMethod.fee}%</small>
                  )}
                </span>
                <span>{formatCurrency(feeBreakdown.paymentFee)}</span>
              </div>
            )}
            
            {selectedPaymentMethod && feeBreakdown.paymentFee === 0 && (
              <div className={classes.summary_row}>
                <span>
                  {t("Payment Fee")} ({paymentSummary.paymentMethodName})
                </span>
                <span className={classes.free_fee}>{t("FREE")}</span>
              </div>
            )}
          </div>
          
          <hr />
          <div className={`${classes.summary_row} ${classes.total}`}>
            <span>{t("Total Payment")}</span>
            <span>{formatCurrency(paymentSummary.total)}</span>
          </div>
          
          {/* Payment Method Info */}
          {selectedPaymentMethod && (
            <div className={classes.payment_method_info}>
              <div className={classes.method_display}>
                <img 
                  src={selectedPaymentMethod.img} 
                  alt={selectedPaymentMethod.name}
                  className={classes.method_icon}
                />
                <div className={classes.method_details}>
                  <span className={classes.method_name}>{selectedPaymentMethod.name}</span>
                  {selectedPaymentMethod.processingTime && (
                    <span className={classes.processing_time}>
                      {t("Processing")}: {selectedPaymentMethod.processingTime}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Rating Section */}
        <div className={classes.rating_section}>
          <h3 className={classes.rating_title}>{t("Reviews & Ratings")}</h3>
          <div className={classes.rating_content}>
            <div className={classes.rating_score}>{ratingData.score}</div>
            <div className={classes.rating_stars}>
              {renderStars(5)}
            </div>
          </div>
          <p className={classes.rating_subtitle}>
            {t("Based on")} {ratingData.totalRatings} {t("ratings")}
          </p>
          
          {/* Reviews */}
          <div className={classes.reviews_container}>
            {ratingData.reviews.map((review, index) => (
              <div key={index} className={classes.review_item}>
                <div className={classes.review_header}>
                  <span className={classes.reviewer_name}>{review.name}</span>
                  <div className={classes.review_stars}>
                    {renderStars(review.rating)}
                  </div>
                </div>
                <p className={classes.review_comment}>{review.comment}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Help Section */}
        <div className={classes.help_section} role="button" tabIndex={0}>
          <div className={classes.help_content}>
            <div className={classes.help_icon}>
              <Icon icon="ph:headset-bold" width="28" height="28" />
            </div>
            <div className={classes.help_text}>
              <h4 className={classes.help_title}>{t("Need Help?")}</h4>
              <p className={classes.help_description}>
                {t("You can contact admin here.")}
              </p>
            </div>
            <Icon icon="ph:arrow-up-right-bold" width="20" height="20" />
          </div>
        </div>
      </section>
    </div>
  );
});

GameInfo.displayName = 'GameInfo';

// Loading and Error components
const LoadingSpinner: React.FC = React.memo(() => (
  <div className="text-center py-3">
    <div className="spinner-border" role="status">
      <span className="visually-hidden">Loading...</span>
    </div>
  </div>
));

LoadingSpinner.displayName = 'LoadingSpinner';

const ErrorDisplay: React.FC<{ 
  error: string; 
  onRetry: () => void; 
  t: (key: string) => string;
}> = React.memo(({ error, onRetry, t }) => (
  <div className={classes.errorContainer}>
    <div className={classes.errorMessage}>
      {t("errorLoadingNominalOptions")}: {error}
    </div>
    <button 
      type="button" 
      onClick={onRetry} 
      className={`btn btn-outline-secondary ${classes.retryButton}`}
    >
      <i className="fas fa-sync"></i> {t("tryAgain")}
    </button>
  </div>
));

ErrorDisplay.displayName = 'ErrorDisplay';

// Main GameDetail component
const GameDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  
  const formRefs = useRef({
    email: null as any,
    userId: null as any,
    serverId: null as any
  });

  const [state, dispatch] = useReducer(appReducer, initialAppState);

  // Memoized values with proper type assertion
  const numericId = useMemo(() => parseInt(id || "0", 10), [id]);
  
  const game = useMemo(() => {
    const foundGame = gameData.find(game => game.id === numericId);
    return foundGame as GameItem | undefined;
  }, [numericId]);

  const currentBanner = useMemo(() => 
    game ? gameData.find(banner => 
      banner.id === numericId || banner.name === game.name
    ) as GameItem | undefined : undefined,
    [numericId, game]
  );

  const gameFeatures = useMemo(() => [
    t("Fast Process"),
    t("24/7 Chat Support"),
    t("Secure Payment")
  ], [t]);

  // Get selected payment method
  const selectedPaymentMethod = useMemo(() => {
    if (!state.form.selectedPayment) return undefined;
    
    return findPaymentMethod(
      paymentMethods as PaymentGroup[], 
      state.form.selectedPayment.groupId, 
      state.form.selectedPayment.methodId
    );
  }, [state.form.selectedPayment]);

  // API functions
  const fetchNominalOptions = useCallback(async () => {
    dispatch(formActions.setLoading(true));
    dispatch(formActions.setError(null));
    try {
      const data = await api.get<INominalOptionTable[]>(API_CONFIG.ENDPOINTS.NOMINAL_OPTIONS);
      dispatch(formActions.setNominalOptions(data ?? []));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t("unknownError");
      dispatch(formActions.setError(errorMessage));
    } finally {
      dispatch(formActions.setLoading(false));
    }
  }, [t]);

  // Event handlers
  const handlers = useMemo(() => ({
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      dispatch(formActions.updateField(name as keyof FormState, value));
    },
    
    handleNominalSelect: (nominalId: string | number, price: number) => {
      dispatch(formActions.selectNominal(nominalId));
      dispatch(formActions.setSelectedPrice(price));
      console.log(`Selected nominal: ${nominalId}, Price: ${price}`);
    },
    
    handlePaymentSelect: (groupId: string | number, methodId: string | number) => {
      dispatch(formActions.selectPayment({ groupId, methodId }));
      console.log(`Selected payment method: Group ${groupId}, Method ${methodId}`);
    },
    
    handleResetForm: () => {
      dispatch(formActions.resetForm());
      Object.values(formRefs.current).forEach(ref => {
        if (ref && ref.reset) ref.reset();
      });
    },
    
    handleRetryFetch: () => {
      fetchNominalOptions();
    }
  }), [fetchNominalOptions]);

  // Enhanced form submission
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    const errors = validateForm(state.form);
    
    if (errors.length > 0) {
      toast.error(`${t("Please fix the form")}:\n${errors.join('\n')}`);
      return;
    }
    
    dispatch(formActions.setLoading(true));
    
    try {
      const paymentFee = calculatePaymentFee(selectedPaymentMethod, state.form.selectedPrice);
      const baseFee = Math.round(state.form.selectedPrice * FEE_PERCENTAGE);
      const totalAmount = state.form.selectedPrice + baseFee + paymentFee;
      
      const formPayload = {
        email: state.form.email,
        userId: state.form.userId,
        serverId: state.form.serverId,
        selectedNominal: state.form.selectedNominal,
        selectedPayment: state.form.selectedPayment,
        gameId: numericId,
        itemPrice: state.form.selectedPrice,
        baseFee,
        paymentFee,
        totalAmount
      };
      
      console.log("Form data:", formPayload);
      
      // API call would go here
      // await apiCall(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.ORDERS}`, 'POST', formPayload);
      
      toast.success(t("Purchase successfully confirmed!"));
      handlers.handleResetForm();
    } catch (error) {
      console.error("Submission error:", error);
      toast.error(t("An error occurred while processing the order"));
    } finally {
      dispatch(formActions.setLoading(false));
    }
  }, [state.form, t, numericId, selectedPaymentMethod, handlers]);

  // Effects
  useEffect(() => {
    fetchNominalOptions();
  }, [fetchNominalOptions]);

  // Scroll ke atas saat membuka halaman detail (atau saat ganti game)
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [numericId]);

  // Early return for missing game
  if (!game) {
    return (
      <div className={classes.error_container}>
        <HeaderMenu />
        <div className="container text-center py-5">
          <h2>{t("Game not found!")}</h2>
          <p>{t("The game ID you are looking for is not available.")}</p>
        </div>
        <Footer />
      </div>
    );
  }

  // Options to display
  const optionsToDisplay = useMemo(() => 
    game?.nominalOptions?.length ? game.nominalOptions : state.nominalOptions,
    [game?.nominalOptions, state.nominalOptions]
  );

  return (
    <>
      <HeaderMenu />
      <div className={classes.wrapper}>
        <GameBanner
          gameLogo={currentBanner?.imgSrc || game.imgSrc}
          features={gameFeatures}
          gameTitle={currentBanner?.name || game.name}
          publisher={currentBanner?.publisher || game.publisher || "Unknown"}
          backgroundImage={game.imgSrc}
        />
            
        <div className="row">
          <div className="col-lg-8 mt-2 mb-2" id="purchase-form">
            <form onSubmit={handleSubmit} noValidate>  
              <InputField
                ref={formRefs.current.email}
                label={t("Email Address")}
                type="email"
                name="email"
                value={state.form.email}
                onChange={handlers.handleInputChange}
                placeholder="youremail@gmail.com"
                required
                errorMessage={t("Invalid email format")}
                disabled={state.isLoading}
              />

              <FormSection title={t("Enter User ID")} number={1}>
                <div className={classes.user_data_container}>
                  <InputField
                    ref={formRefs.current.userId}
                    label=""
                    type="text"
                    name="userId"
                    value={state.form.userId}
                    onChange={handlers.handleInputChange}
                    placeholder={t("Enter ID")}
                    required
                    disabled={state.isLoading}
                  />
                  <InputField
                    ref={formRefs.current.serverId}
                    label=""
                    type="text"
                    name="serverId"
                    value={state.form.serverId}
                    onChange={handlers.handleInputChange}
                    placeholder={t("Enter Server")}
                    required
                    disabled={state.isLoading}
                  />
                </div>
              </FormSection>

              <FormSection title={t("Select Denomination Amount")} number={2}>
                {state.isLoading ? (
                  <LoadingSpinner />
                ) : state.error ? (
                  <ErrorDisplay 
                    error={state.error} 
                    onRetry={handlers.handleRetryFetch} 
                    t={t}
                  />
                ) : (
                  <motion.div
                    className="row row-cols-2"
                    initial="hidden"
                    animate="visible"
                    variants={{
                      hidden: {},
                      visible: { transition: { staggerChildren: 0.06 } }
                    }}
                  >
                    {optionsToDisplay.map((option, index) => (
                      <motion.div
                        key={option.id}
                        className="col mb-3"
                        variants={{
                          hidden: { opacity: 0, y: 16 },
                          visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } }
                        }}
                      >
                        <NominalOption
                          option={option}
                          isSelected={state.form.selectedNominal}
                          onSelect={handlers.handleNominalSelect}
                          valueLabel={t("Diamonds")}
                          disabled={state.isLoading}
                          animationDelay={index * 100}
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </FormSection>

              <FormSection title={t("Payment Method")} number={3}>
                <AccordionPaymentOptions 
                  paymentMethods={paymentMethods as PaymentGroup[]}
                  onSelectMethod={handlers.handlePaymentSelect}
                  selectedMethod={state.form.selectedPayment}
                  transactionAmount={state.form.selectedPrice}
                  showFees={true}
                  showProcessingTime={true}
                  disabled={state.isLoading}
                />
              </FormSection>

              <section className={`${classes.form_section_container} ${classes.clear}`}>
                <div className={classes.actions_container}>
                  <div className={classes.trust_row}>
                    <span className={classes.trust_pill}>
                      <Icon icon="ph:lock-key-fill" width="14" height="14" />
                      {t("256-bit Encrypted")}
                    </span>
                    <span className={classes.trust_pill}>
                      <Icon icon="ph:shield-check-fill" width="14" height="14" />
                      {t("Transaksi Aman")}
                    </span>
                    <span className={classes.trust_pill}>
                      <Icon icon="ph:lightning-fill" width="14" height="14" />
                      {t("Instant Process")}
                    </span>
                  </div>

                  <div className={classes.actions_row}>
                    <button
                      type="button"
                      onClick={handlers.handleResetForm}
                      className="btn btn-outline-secondary"
                      disabled={state.isLoading}
                    >
                      <Icon icon="ph:arrow-counter-clockwise-bold" width="18" height="18" />
                      {t("Reset")}
                    </button>

                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={state.isLoading}
                    >
                      {state.isLoading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status">
                            <span className="visually-hidden">Loading...</span>
                          </span>
                          {t("Processing")}
                        </>
                      ) : (
                        <>
                          <Icon icon="ph:lightning-fill" width="18" height="18" />
                          {t("Bayar Sekarang")}
                          <Icon icon="ph:arrow-right-bold" width="18" height="18" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </section>
            </form>
          </div>

          <GameInfo 
            game={game} 
            selectedPrice={state.form.selectedPrice} 
            selectedPaymentMethod={selectedPaymentMethod}
            paymentGroups={paymentMethods as PaymentGroup[]}
          />
        </div>
      </div>
      
      <Footer />
    </>
  );
};

export default React.memo(GameDetail);