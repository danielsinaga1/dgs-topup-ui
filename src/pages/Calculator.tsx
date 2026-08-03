import React, { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { motion, AnimatePresence } from 'framer-motion';
import { gameData } from '../component/data';
import { paymentMethods } from '../component/data';
import HeaderMenu from '../component/HomePage/Header/HeaderMenu';
import Footer from '../component/HomePage/Footer/Footer';
import classes from './Calculator.module.scss';

const formatCurrency = (() => {
  const formatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  return (amount: number) => formatter.format(amount);
})();

const FEE_PERCENTAGE = 0.05;

type Step = 1 | 2 | 3;

const Calculator: React.FC = () => {
  const [step, setStep] = useState<Step>(1);
  const [selectedGameId, setSelectedGameId] = useState<number | null>(null);
  const [selectedNominalId, setSelectedNominalId] = useState<string | null>(null);
  const [selectedPaymentGroup, setSelectedPaymentGroup] = useState<string | number | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string | number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const filteredGames = useMemo(
    () =>
      gameData.filter((g) =>
        g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.publisher?.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [searchQuery]
  );

  const selectedGame = useMemo(
    () => gameData.find((g) => g.id === selectedGameId) ?? null,
    [selectedGameId]
  );

  const selectedNominal = useMemo(
    () => selectedGame?.nominalOptions?.find((n: any) => n.id === selectedNominalId) ?? null,
    [selectedGame, selectedNominalId]
  );

  const selectedMethod = useMemo(() => {
    if (!selectedPaymentGroup || !selectedPaymentMethod) return null;
    const group = (paymentMethods as any[]).find((g) => g.id === selectedPaymentGroup);
    return group?.methods?.find((m: any) => m.id === selectedPaymentMethod) ?? null;
  }, [selectedPaymentGroup, selectedPaymentMethod]);

  const priceBreakdown = useMemo(() => {
    const base = selectedNominal?.price ?? 0;
    const platformFee = Math.round(base * FEE_PERCENTAGE);
    let paymentFee = 0;
    if (selectedMethod?.fee) {
      paymentFee =
        selectedMethod.feeType === 'percentage'
          ? Math.round(base * (selectedMethod.fee / 100))
          : selectedMethod.fee;
    }
    const total = base + platformFee + paymentFee;
    return { base, platformFee, paymentFee, total };
  }, [selectedNominal, selectedMethod]);

  const handleSelectGame = useCallback((gameId: number) => {
    setSelectedGameId(gameId);
    setSelectedNominalId(null);
    setSelectedPaymentGroup(null);
    setSelectedPaymentMethod(null);
    setStep(2);
  }, []);

  const handleSelectNominal = useCallback((nominalId: string) => {
    setSelectedNominalId(nominalId);
    setStep(3);
  }, []);

  const handleSelectPaymentMethod = useCallback((groupId: string | number, methodId: string | number) => {
    setSelectedPaymentGroup(groupId);
    setSelectedPaymentMethod(methodId);
  }, []);

  const handleReset = useCallback(() => {
    setSelectedGameId(null);
    setSelectedNominalId(null);
    setSelectedPaymentGroup(null);
    setSelectedPaymentMethod(null);
    setSearchQuery('');
    setStep(1);
  }, []);

  const handleCopy = useCallback(() => {
    const text = `Game: ${selectedGame?.name}\nItem: ${selectedNominal ? (typeof selectedNominal.diamonds !== 'undefined' ? `${selectedNominal.diamonds}` : '') : ''}\nHarga: ${formatCurrency(priceBreakdown.base)}\nBiaya Platform: ${formatCurrency(priceBreakdown.platformFee)}\nBiaya Pembayaran: ${formatCurrency(priceBreakdown.paymentFee)}\nTotal: ${formatCurrency(priceBreakdown.total)}`;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [selectedGame, selectedNominal, priceBreakdown]);

  const stepLabels = ['Pilih Game', 'Pilih Nominal', 'Hitung Biaya'];

  return (
    <>
      <HeaderMenu />
      <div className={classes.wrapper}>
        {/* Hero */}
        <div className={classes.hero}>
          <div className={classes.hero_icon_wrap}>
            <Icon icon="ph:calculator-bold" width="36" height="36" />
          </div>
          <h1 className={classes.hero_title}>Kalkulator Top Up</h1>
          <p className={classes.hero_subtitle}>
            Hitung estimasi biaya top up game favoritmu termasuk biaya platform dan metode pembayaran.
          </p>
        </div>

        {/* Step Indicator */}
        <div className={classes.steps}>
          {stepLabels.map((label, i) => {
            const s = (i + 1) as Step;
            const isDone = step > s;
            const isActive = step === s;
            return (
              <React.Fragment key={s}>
                <button
                  className={`${classes.step_item} ${isActive ? classes.step_active : ''} ${isDone ? classes.step_done : ''}`}
                  onClick={() => isDone && setStep(s)}
                  disabled={!isDone}
                  type="button"
                >
                  <div className={classes.step_dot}>
                    {isDone ? <Icon icon="ph:check-bold" width="14" height="14" /> : s}
                  </div>
                  <span className={classes.step_label}>{label}</span>
                </button>
                {i < stepLabels.length - 1 && (
                  <div className={`${classes.step_line} ${isDone ? classes.done : ''}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className={classes.main_layout}>
          {/* Left — Steps */}
          <div className={classes.steps_panel}>
            <AnimatePresence mode="wait">
              {/* Step 1 — Choose Game */}
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className={classes.panel_header}>
                    <div className={classes.panel_num}>1</div>
                    <div>
                      <h2 className={classes.panel_title}>Pilih Game</h2>
                      <p className={classes.panel_sub}>Temukan game yang ingin kamu top up</p>
                    </div>
                  </div>

                  <div className={classes.search_wrap}>
                    <Icon icon="ph:magnifying-glass-bold" className={classes.search_icon} width="18" height="18" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari game..."
                      className={classes.search_input}
                    />
                  </div>

                  <div className={classes.game_grid}>
                    {filteredGames.map((game) => (
                      <button
                        key={game.id}
                        type="button"
                        className={`${classes.game_tile} ${selectedGameId === game.id ? classes.selected : ''}`}
                        onClick={() => handleSelectGame(game.id)}
                      >
                        <img src={game.imgSrc} alt={game.name} className={classes.game_img} />
                        <div className={classes.game_info}>
                          <span className={classes.game_name}>{game.name}</span>
                          <span className={classes.game_pub}>{game.publisher}</span>
                        </div>
                        {selectedGameId === game.id && (
                          <div className={classes.game_check}>
                            <Icon icon="ph:check-circle-fill" width="18" height="18" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>

                  {filteredGames.length === 0 && (
                    <div className={classes.empty_search}>
                      <Icon icon="ph:game-controller-bold" width="36" height="36" />
                      <p>Game tidak ditemukan</p>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Step 2 — Choose Nominal */}
              {step === 2 && selectedGame && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className={classes.panel_header}>
                    <div className={classes.panel_num}>2</div>
                    <div>
                      <h2 className={classes.panel_title}>Pilih Nominal</h2>
                      <p className={classes.panel_sub}>Pilih jumlah item untuk {selectedGame.name}</p>
                    </div>
                  </div>

                  <button type="button" className={classes.back_btn} onClick={() => setStep(1)}>
                    <Icon icon="ph:arrow-left-bold" width="16" height="16" />
                    Ganti Game
                  </button>

                  <div className={classes.selected_game_chip}>
                    <img src={selectedGame.imgSrc} alt={selectedGame.name} className={classes.chip_img} />
                    <span>{selectedGame.name}</span>
                    <span className={classes.chip_pub}>{selectedGame.publisher}</span>
                  </div>

                  <div className={classes.nominal_grid}>
                    {selectedGame.nominalOptions?.map((opt: any) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`${classes.nominal_tile} ${selectedNominalId === opt.id ? classes.selected : ''}`}
                        onClick={() => handleSelectNominal(opt.id)}
                      >
                        <span className={classes.nominal_diamonds}>
                          {typeof opt.diamonds === 'string' ? opt.diamonds : opt.diamonds}
                          <small className={classes.nominal_unit}>
                            {typeof opt.diamonds === 'number' ? ' Diamonds' : ''}
                          </small>
                        </span>
                        <span className={classes.nominal_price}>{formatCurrency(opt.price)}</span>
                        {selectedNominalId === opt.id && (
                          <div className={classes.nominal_check}>
                            <Icon icon="ph:check-circle-fill" width="16" height="16" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Step 3 — Payment */}
              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className={classes.panel_header}>
                    <div className={classes.panel_num}>3</div>
                    <div>
                      <h2 className={classes.panel_title}>Hitung Biaya</h2>
                      <p className={classes.panel_sub}>Pilih metode pembayaran untuk melihat total biaya</p>
                    </div>
                  </div>

                  <button type="button" className={classes.back_btn} onClick={() => setStep(2)}>
                    <Icon icon="ph:arrow-left-bold" width="16" height="16" />
                    Ganti Nominal
                  </button>

                  <div className={classes.payment_groups}>
                    {(paymentMethods as any[]).map((group) => (
                      <div key={group.id} className={classes.payment_group}>
                        <div className={classes.payment_group_title}>
                          <Icon icon="ph:wallet-bold" width="14" height="14" />
                          {group.title}
                        </div>
                        <div className={classes.payment_methods_list}>
                          {group.methods?.map((method: any) => {
                            const isSelected =
                              selectedPaymentGroup === group.id && selectedPaymentMethod === method.id;
                            const fee = method.fee
                              ? method.feeType === 'percentage'
                                ? Math.round((selectedNominal?.price ?? 0) * (method.fee / 100))
                                : method.fee
                              : 0;
                            return (
                              <button
                                key={method.id}
                                type="button"
                                className={`${classes.method_tile} ${isSelected ? classes.selected : ''}`}
                                onClick={() => handleSelectPaymentMethod(group.id, method.id)}
                              >
                                <img src={method.img} alt={method.name} className={classes.method_img} />
                                <div className={classes.method_info}>
                                  <span className={classes.method_name}>{method.name}</span>
                                  {fee > 0 ? (
                                    <span className={classes.method_fee}>+{formatCurrency(fee)}</span>
                                  ) : (
                                    <span className={classes.method_free}>GRATIS</span>
                                  )}
                                </div>
                                {isSelected && (
                                  <Icon icon="ph:check-circle-fill" className={classes.method_check} width="18" height="18" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right — Summary */}
          <div className={classes.summary_panel}>
            <div className={classes.summary_card}>
              <div className={classes.summary_title}>
                <Icon icon="ph:chart-line-up-bold" width="16" height="16" />
                Ringkasan Harga
              </div>

              {!selectedGame && (
                <div className={classes.summary_empty}>
                  <Icon icon="ph:game-controller-bold" width="40" height="40" />
                  <p>Pilih game untuk memulai kalkulasi</p>
                </div>
              )}

              {selectedGame && (
                <div className={classes.summary_game}>
                  <img src={selectedGame.imgSrc} alt={selectedGame.name} className={classes.summary_game_img} />
                  <div>
                    <div className={classes.summary_game_name}>{selectedGame.name}</div>
                    <div className={classes.summary_game_pub}>{selectedGame.publisher}</div>
                  </div>
                </div>
              )}

              {selectedNominal && (
                <div className={classes.summary_nominal}>
                  <Icon icon="ph:diamond-bold" width="14" height="14" />
                  {typeof selectedNominal.diamonds === 'string'
                    ? selectedNominal.diamonds
                    : `${selectedNominal.diamonds} Diamonds`}
                </div>
              )}

              <div className={classes.summary_rows}>
                <div className={classes.summary_row}>
                  <span>Harga Item</span>
                  <span>{selectedNominal ? formatCurrency(priceBreakdown.base) : '—'}</span>
                </div>
                <div className={classes.summary_row}>
                  <span>Biaya Platform (5%)</span>
                  <span>{selectedNominal ? formatCurrency(priceBreakdown.platformFee) : '—'}</span>
                </div>
                <div className={classes.summary_row}>
                  <span>
                    Biaya Pembayaran
                    {selectedMethod && <small> ({selectedMethod.name})</small>}
                  </span>
                  <span>
                    {selectedMethod
                      ? priceBreakdown.paymentFee === 0
                        ? <span className={classes.free_tag}>GRATIS</span>
                        : formatCurrency(priceBreakdown.paymentFee)
                      : '—'}
                  </span>
                </div>
                <div className={`${classes.summary_row} ${classes.total_row}`}>
                  <span>Total</span>
                  <span className={classes.total_val}>
                    {selectedNominal ? formatCurrency(priceBreakdown.total) : '—'}
                  </span>
                </div>
              </div>

              {selectedNominal && (
                <div className={classes.summary_actions}>
                  {selectedGame && (
                    <Link
                      to={`/game-detail/${selectedGame.id}`}
                      className={classes.topup_btn}
                    >
                      <Icon icon="ph:lightning-fill" width="16" height="16" />
                      Top Up Sekarang
                      <Icon icon="ph:arrow-right-bold" width="14" height="14" />
                    </Link>
                  )}
                  <button type="button" className={classes.copy_btn} onClick={handleCopy}>
                    {copied
                      ? <><Icon icon="ph:check-bold" width="16" height="16" /> Tersalin!</>
                      : <><Icon icon="ph:copy-bold" width="16" height="16" /> Salin Rincian</>
                    }
                  </button>
                </div>
              )}

              {selectedNominal && (
                <div className={classes.trust_row}>
                  <span className={classes.trust_pill}>
                    <Icon icon="ph:shield-check-fill" width="12" height="12" />
                    Aman
                  </span>
                  <span className={classes.trust_pill}>
                    <Icon icon="ph:lightning-fill" width="12" height="12" />
                    Instan
                  </span>
                  <span className={classes.trust_pill}>
                    <Icon icon="ph:headset-bold" width="12" height="12" />
                    24/7 Support
                  </span>
                </div>
              )}
            </div>

            {/* Reset button */}
            {(selectedGameId || selectedNominalId) && (
              <button type="button" className={classes.reset_btn} onClick={handleReset}>
                <Icon icon="ph:arrow-counter-clockwise-bold" width="14" height="14" />
                Mulai Ulang
              </button>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Calculator;
