import { useState } from "react";
import { useParams } from "react-router-dom";
import bannerML from "../assets/img/ml-banner.jpg";
import bannerFF from "../assets/img/ff-banner.jpg";
import bannerPUBG from "../assets/img/pubgm-banner.jpg";
import bannerValorant from "../assets/img/valorant-card.png";
import bannerGrowtopia from "../assets/img/growtopia-card.png";
import { HeaderMenu } from "./HomePage/Header/HeaderMenu";
import { Footer } from "./HomePage/Footer/Footer";
import Accordion from 'react-bootstrap/Accordion';
import { Card } from "react-bootstrap";

// Move this data to a separate file
const gameData = [
  {
    id: "1",
    name: "Valorant",
    imgSrc: bannerValorant,
    link: "topup-pages/gi.html",
    description: "First-person tactical shooter game.",
    nominalOptions: [
      { id: "086", diamonds: 86, price: 20000 },
      { id: "172", diamonds: 172, price: 40000 },
      { id: "257", diamonds: 257, price: 60000 },
    ],
  },
  {
    id: "2",
    name: "Mobile Legends",
    imgSrc: bannerML,
    link: "topup-pages/ml.html",
    description: "Multiplayer Online Battle Arena (MOBA) game.",
    nominalOptions: [
      { id: "086", diamonds: 86, price: 20000 },
      { id: "172", diamonds: 172, price: 40000 },
      { id: "257", diamonds: 257, price: 60000 },
    ],
  },
  {
    id: "3",
    name: "Free Fire",
    imgSrc: bannerFF,
    link: "topup-pages/ff.html",
    description: "Battle Royale game with fast-paced action.",
    nominalOptions: [
      { id: "086", diamonds: 86, price: 20000 },
      { id: "172", diamonds: 172, price: 40000 },
      { id: "257", diamonds: 257, price: 60000 },
    ],
  },
  {
    id: "4",
    name: "PUBG Mobile",
    imgSrc: bannerPUBG,
    link: "topup-pages/pubgm.html",
    description: "Battle Royale with tactical gameplay.",
    nominalOptions: [
      { id: "086", diamonds: '86 UC', price: 20000 },
      { id: "172", diamonds: '172 UC', price: 40000 },
      { id: "257", diamonds: '257 UC', price: 60000 },
    ],
  },
  {
    id: "5",
    name: "Growtopia",
    imgSrc: bannerGrowtopia,
    link: "topup-pages/growtopia.html",
    description: "Sandbox-style MMORPG with creativity-focused gameplay.",
    nominalOptions: [
      { id: "086", diamonds: 86, price: 20000 },
      { id: "172", diamonds: 172, price: 40000 },
      { id: "257", diamonds: 257, price: 60000 },
    ],
  },
];

const paymentMethods = [
  {
    id: 'ewallet',
    title: 'E-WALLET',
    methods: [
      { name: 'QRIS', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/44ad59539d914915f034fd588c3cdb01.png' },
      { name: 'GO-PAY', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/62305776872e452f8f3447ccfcea5c90.png' },
      { name: 'OVO', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/332500adf61e23bdd545295b0ca8a5f9.png' },
      { name: 'ShopeePay', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/e1aa4c998130254b6854ee8fbcf95ce8.' },
      { name: 'DANA', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/3aad4c1c3744d75fcf8af981ed7f11de.png' },
    ],
  },
  // Other payment methods...
];

// Create reusable components
const FormSection = ({ title, children }) => (
  <section className="form-section-container">
    <div className="form-section-header">
      <h5 className="form-section-title">{title}</h5>
    </div>
    <div className="form-section-body">
      {children}
    </div>
  </section>
);

const PaymentMethodItem = ({ method, onSelect, isSelected }) => (
  <div className="payment-container">
    <div className="list-group">
      <input
        type="radio"
        name="payment"
        id={method.id}
        value={method.id}
        onChange={() => onSelect(method.id)}
        checked={isSelected === method.id}
      />
      <label htmlFor={method.id} className="list-group-item">
        <div className="payment-text">
          <div className="col name-wallet">
            <i className={method.icon}></i> {method.name}
          </div>
        </div>
      </label>
    </div>
  </div>
);

const NominalOption = ({ option, onSelect, isSelected }) => (
  <div className="col-lg_4 mt-3">
    <div className="list-group">
      <input
        type="radio"
        name="diamond"
        id={`nominal-${option.id}`}
        value={option.id}
        onChange={() => onSelect(option.id)}
        checked={isSelected === option.id}
      />
      <label htmlFor={`nominal-${option.id}`} className="list-group-item">
        <div className="nominal-row">
          <div className="col name-prod">{option.diamonds} Diamonds</div>
          <div className="col nominal-price">Rp. {option.price}</div>
        </div>
      </label>
    </div>
  </div>
);

const GameDetail = () => {
  const { id } = useParams();
  const game = gameData.find((game) => game.id === parseInt(id));

  if (!game) return <div>Game not found!</div>;

  const [formData, setFormData] = useState({
    email: "",
    userId: "",
    serverId: "",
    selectedNominal: null,
    selectedPayment: null
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNominalSelect = (nominalId) => {
    setFormData(prev => ({ ...prev, selectedNominal: nominalId }));
  };

  const handlePaymentSelect = (paymentId) => {
    setFormData(prev => ({ ...prev, selectedPayment: paymentId }));
  };

  const handleSubmit = () => {
    const { email, userId, serverId, selectedNominal, selectedPayment } = formData;
    if (!email || !userId || !serverId || !selectedNominal || !selectedPayment) {
      alert("Please fill in all fields.");
      return;
    }
    // Handle purchase logic
    alert("Purchase confirmed!");
  };

  const renderAccordionPaymentOptions = () => {
    return paymentMethods.map((group, index) => (
      <Accordion defaultActiveKey="0" key={index}>
        <Card className="text-center">
          <Card.Header>{group.title}</Card.Header>
          <Accordion.Body as={Card.Header} eventKey={index.toString()}>
            {group.title}
          </Accordion.Body>
          <Accordion.Collapse eventKey={index.toString()}>
            <Card.Body>
              <div className="row">
                {group.methods.map((method, idx) => (
                  <div className="col-lg-6 mt-3" key={idx}>
                    <div className="list-group">
                      <label htmlFor={method.name} className="list-group-item-payment">
                        <div className="payment-text">
                          <div className="col name-wallet">
                            <div className="nominal-row">
                              <div className="col name-prod">
                                <img
                                  src={method.img}
                                  alt={method.name}
                                  style={{ width: '50px', height: '50px', marginRight: '10px' }}
                                />
                              </div>
                              <div className="col nominal-price">{method.name}</div>
                            </div>
                          </div>
                        </div>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </Card.Body>
          </Accordion.Collapse>
          <Card.Footer className="text-muted">
            <ul className="list-unstyled d-flex flex-wrap">
              {group.methods.map((method, idx) => (
                <li key={idx} className="d-flex align-items-center mb-2 me-3">
                  <img
                    src={method.img}
                    alt={method.name}
                    style={{ width: '40px', height: '40px', marginRight: '10px' }}
                  />
                  <span>{method.name}</span>
                </li>
              ))}
            </ul>
          </Card.Footer>
        </Card>
      </Accordion>
    ));
  };

  const simplifiedPaymentMethods = [
    { id: "qris", name: "QRIS(DANA,OVO,SHOPEEPAY, GOPAY)", icon: "fas fa-wallet" },
    { id: "virtual-account", name: "Virtual Account", icon: "fas fa-credit-card" },
    { id: "store", name: "Convenience Store", icon: "fas fa-store" },
  ];

  return (
    <>
      <HeaderMenu />
      <div className="wrapper pt-4">
        <div className="container">
          <div className="row">
            {/* Game Info Section */}
            <div className="col-lg-4 mt-2 mb-2" id="product">
              <section className="product-info">
                <div className="product-banner_container">
                  <img src={game.imgSrc} alt={game.name} className="product-banner" />
                </div>
                <div className="product-desc_container">
                  <h3>{game.name}</h3>
                  <span className="strip-primary"></span>
                  <div className="product-desc-details">
                    <span className="text-muted">Proses Otomatis</span>
                    <p>Top Up {game.name}</p>
                    <p>Metode Pembayaran</p>
                    <p>Proses Fast 3 Detik Setelah Pembayaran</p>
                  </div>
                </div>
              </section>
            </div>

            {/* Purchase Form Section */}
            <div className="col-lg-8 mt-2 mb-2" id="purchase-form">
              <form>
                <FormSection title="Alamat Email">
                  <div className="email-container">
                    <input
                      type="email"
                      name="email"
                      id="email"
                      className="form"
                      placeholder="youremail@gmail.com"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </FormSection>

                <FormSection title="Masukkan User ID">
                  <div className="user-data_container">
                    <div className="user-data">
                      <div className="uid-data_container">
                        <div className="uid-data">
                          <label htmlFor="form-uid"></label>
                          <input
                            type="number"
                            name="userId"
                            id="uid"
                            className="form"
                            placeholder="Masukkan ID"
                            value={formData.userId}
                            onChange={handleInputChange}
                            required
                          />
                        </div>
                      </div>
                      <div className="serverid-data-container">
                        <div className="serverid-data">
                          <label htmlFor="form-serverid"></label>
                          <input
                            type="number"
                            name="serverId"
                            id="server"
                            className="form"
                            placeholder="Masukkan Server"
                            value={formData.serverId}
                            onChange={handleInputChange}
                            required
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </FormSection>

                <FormSection title="Pilih Nominal">
                  <div className="row row-cols_2">
                    {game.nominalOptions.map(option => (
                      <NominalOption 
                        key={option.id}
                        option={option} 
                        onSelect={handleNominalSelect}
                        isSelected={formData.selectedNominal}
                      />
                    ))}
                  </div>
                </FormSection>

                <FormSection title="Pilih Pembayaran">
                  <div className="payment-row">
                    {simplifiedPaymentMethods.map(method => (
                      <PaymentMethodItem 
                        key={method.id}
                        method={method} 
                        onSelect={handlePaymentSelect}
                        isSelected={formData.selectedPayment}
                      />
                    ))}
                  </div>

                  <div className="payment-row">
                    {renderAccordionPaymentOptions()}
                  </div>
                </FormSection>

                <section className="form-section-container clear">
                  <div className="float-end">
                    <button 
                      type="button" 
                      onClick={handleSubmit} 
                      className="btn btn-primary"
                    >
                      <i className="fas fa-cart-arrow-down"></i> Order Now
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

export default GameDetail;