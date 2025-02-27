import React, { useState } from "react";
import { useParams } from "react-router-dom";
import bannerML from "../assets/img/ml-banner.jpg";
import bannerFF from "../assets/img/ff-banner.jpg";
import bannerPUBG from "../assets/img/pubgm-banner.jpg";
import bannerValorant from "../assets/img/valorant-card.png";
import bannerGrowtopia from "../assets/img/growtopia-card.png";
import { HeaderMenu } from "./HomePage/Header/HeaderMenu";
import { Footer } from "./HomePage/Footer/Footer";
// import { Accordion } from "react-bootstrap";
import Accordion from 'react-bootstrap/Accordion';
import { Card, CardBody, Button } from "react-bootstrap";



import { useContext } from 'react';

import AccordionContext from 'react-bootstrap/AccordionContext';
import { useAccordionButton } from 'react-bootstrap/AccordionButton';



// Simplified gameData structure with nominalOptions
const gameData = [
  {
    id: 1,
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
    id: 2,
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
    id: 3,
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
    id: 4,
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
    id: 5,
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
    nominalOptions: [
      { id: "086", diamonds: 86, price: 20000 },
      { id: "172", diamonds: 172, price: 40000 },
      { id: "257", diamonds: 257, price: 60000 },
    ],
    methods: [
      { name: 'QRIS', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/44ad59539d914915f034fd588c3cdb01.png' },
      { name: 'GO-PAY', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/62305776872e452f8f3447ccfcea5c90.png' },
      { name: 'OVO', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/332500adf61e23bdd545295b0ca8a5f9.png' },
      { name: 'ShopeePay', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/e1aa4c998130254b6854ee8fbcf95ce8.' },
      { name: 'DANA', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/3aad4c1c3744d75fcf8af981ed7f11de.png' },
    ],
  },
  {
    id: 'virtual-account',
    title: 'VIRTUAL ACCOUNT',
    nominalOptions: [
      { id: "086", diamonds: 86, price: 20000 },
      { id: "172", diamonds: 172, price: 40000 },
      { id: "257", diamonds: 257, price: 60000 },
    ],
    methods: [
      { name: 'BCA VA', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/ab4d3b3c1c7064fe503f20c930ed14a9.png' },
      { name: 'MANDIRI VA', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/5629c3172ab8bcc266ed06c3a2d33290.png' },
      { name: 'BRI VA', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/21a56d9c15d3c6a44845751b953ea713.png' },
      { name: 'BNI VA', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/ee96757e066b76a8ce9feb3c04d02650.png' },
    ],
  },
  {
    id: 'modern-store',
    title: 'MODERN STORE',
    nominalOptions: [
      { id: "086", diamonds: 86, price: 20000 },
      { id: "172", diamonds: 172, price: 40000 },
      { id: "257", diamonds: 257, price: 60000 },
    ],
    methods: [
      { name: 'ALFAMART', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/30b361569ce44d82e67d71aedbcc71f5.png' },
      { name: 'INDOMARET', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/26785b3e158d5f02f6d2b8d36ca0905e.png' },
    ],
  },
];


function ContextAwareToggle({ children, eventKey, callback }: { children: React.ReactNode, eventKey: string, callback?: (eventKey: string) => void }) {
  const { activeEventKey } = useContext(AccordionContext);

  const decoratedOnClick = useAccordionButton(
    eventKey,
    () => callback && callback(eventKey),
  );

  const isCurrentEventKey = activeEventKey === eventKey;

  return (
    <Card
      
      style={{ backgroundColor: isCurrentEventKey ? "pink" : "blue" }}
      onClick={decoratedOnClick}
    >
      {children}
    </Card>
  );
}



const GameDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const game = gameData.find((game) => game.id === parseInt(id));

  if (!game) return <div>Game not found!</div>;

  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [serverId, setServerId] = useState("");
  
  const [selectedNominal, setSelectedNominal] = useState<string | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<string | null>(null);
  
  const handleSubmit = () => {
    if (!email || !userId || !serverId || !selectedNominal || !selectedPayment) {
      alert("Please fill in all fields.");
      return;
    }
    // Handle purchase logic
    alert("Purchase confirmed!");
  };

  const renderNominalOptions = () => {
    return game.nominalOptions.map((option) => (
      <div className="col-lg_4 mt-3" key={option.id}>
        <div className="list-group">
          <input
            type="radio"
            name="diamond"
            id={`nominal-${option.id}`}
            value={option.id}
            onChange={() => setSelectedNominal(option.id)}
            checked={selectedNominal === option.id}
          />
          <label htmlFor={`nominal-${option.id}`} className="list-group-item">
            <div className="nominal-row">
              <div className="col name-prod">{option.diamonds} Diamonds</div>
              <div className="col nominal-price">Rp. {option.price}</div>
            </div>
          </label>
        </div>
      </div>
    ));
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
            </Card.Body>
          </Accordion.Collapse>
          <Card.Footer className="text-muted">
            <ul className="list-unstyled">
              {group.methods.map((method, idx) => (
                <li key={idx} className="d-flex align-items-center mb-2">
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









//        <Accordion defaultActiveKey="0">
//  <Card key={group.id}>
//           <Card.Header>
         
//  {group.title}
//             <ContextAwareToggle eventKey="0">Click me!</ContextAwareToggle>
//          </Card.Header>

//          <Card.Body>
//              <ul className="list-unstyled">
//              {group.methods.map((method, idx) => (
//                   <li key={idx} className="d-flex align-items-center mb-2">
//                     <img
//                       src={method.img}
//                       alt={method.name}
//                       style={{ width: '40px', height: '40px', marginRight: '10px' }}
//                     />
//                     <span>{method.name}</span>
//                   </li>
//                 ))}
//               </ul>
//             </Card.Body>
        
//         </Card>
//         </Accordion>
    
  // {/* <div className="list-group">
  //         <input
  //           type="radio"
  //           name="diamond"
  //           id={`nominal-${group.id}`}
  //           value={group.id}
  //           onChange={() => setSelectedNominal(group.id)}
  //           checked={selectedNominal === group.id}
  //         />
  //         <label htmlFor={`nominal-${group.id}`} className="list-group-item">
  //           <div className="nominal-row">
  //             <div className="col name-prod">{group.diamonds} Diamonds</div>
  //             <div className="col nominal-price">Rp. {group.price}</div>
  //           </div>
  //         </label>
  //       </div> */}
      
      // <div className="col-lg_4 mt-3" key={option.id}>
      //   <div className="list-group">
      //     <input
      //       type="radio"
      //       name="diamond"
      //       id={`nominal-${option.id}`}
      //       value={option.id}
      //       onChange={() => setSelectedNominal(option.id)}
      //       checked={selectedNominal === option.id}
      //     />
      //     <label htmlFor={`nominal-${option.id}`} className="list-group-item">
      //       <div className="nominal-row">
      //         <div className="col name-prod">{option.diamonds} Diamonds</div>
      //         <div className="col nominal-price">Rp. {option.price}</div>
      //       </div>
      //     </label>
      //   </div>
      // </div>
  

  
  

  const renderPaymentOptions = () => {
   const paymentMethods = [
    { id: "qris", name: "QRIS(DANA,OVO,SHOPEEPAY, GOPAY)", icon: "fas fa-wallet" },
    { id: "virtual-account", name: "Virtual Account", icon: "fas fa-credit-card" },
    { id: "store", name: "Convenience Store", icon: "fas fa-store" },
  ];

    return paymentMethods.map((method) => (
      
      <div className="payment-container" key={method.id}>
        <div className="list-group">
          <input
            type="radio"
            name="payment"
            id={method.id}
            value={method.id}
            onChange={() => setSelectedPayment(method.id)}
            checked={selectedPayment === method.id}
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

    ));

    
  };

  return (
    <>
      <HeaderMenu />
      <div className="wrapper pt-4">
        <div className="container">
          <div className="row">
            <div className="col-lg-4 mt-2 mb-2" id="product">
              {/* Game Info Section */}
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
                <section className="form-section-container">
                <div className="form-section-header">
                  <h5 className="form-section-title">Alamat Email</h5>
                  </div>
                  <div className="form-section-body" id="email_data">
                  <div className="email-container">
                    <input
                      type="email"
                      name="email"
                      id="email"
                      className="form"
                      placeholder="youremail@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  </div>
                </section>

                <section className="form-section-container">
                <div className="form-section-header">
                  <h5 className="form-section-title">Masukkan User ID</h5>
                  </div>
                  <div className="form-section-body" id="uid_data">
                  <div className="user-data_container">
                    <div className="user-data">
                      <div className="uid-data_container">
                        <div className="uid-data">
                          <label htmlFor="form-uid"></label>
                          <input
                    type="number"
                    name="uid"
                    id="uid"
                    className="form"
                    placeholder="Masukkan ID"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    required
                  />
                        </div>
                      </div>
                      <div className="serverid-data-container">
                        <div className="serverid-data">
                          <label htmlFor="form-serverid"></label>
                          <input
                    type="number"
                    name="server"
                    id="server"
                    className="form"
                    placeholder="Masukkan Server"
                    value={serverId}
                    onChange={(e) => setServerId(e.target.value)}
                    required
                  />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                  {/* <input
                    type="number"
                    name="uid"
                    id="uid"
                    className="form"
                    placeholder="Masukkan ID"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    required
                  />
                  <input
                    type="number"
                    name="server"
                    id="server"
                    className="form"
                    placeholder="Masukkan Server"
                    value={serverId}
                    onChange={(e) => setServerId(e.target.value)}
                    required
                  /> */}
                </section>

                <section className="form-section-container">
                <div className="form-section-header">
                  <h5 className="form-section-title">Pilih Nominal</h5>
                  </div>
                  <div className="row row-cols_2">{renderNominalOptions()}</div>
                </section>

                <section className="form-section-container">
                <div className="form-section-header">
                  <h5 className="form-section-title">Pilih Pembayaran</h5>
                  </div>
                  <div className="payment-row">{renderPaymentOptions()}</div>

                  <div className="payment-row">{renderAccordionPaymentOptions()}</div>
                </section>

                <section className="form-section-container clear">
                  <div className="float-end">
                    <button type="button" onClick={handleSubmit} className="btn btn-primary">
                      <i className="fas fa-cart-arrow-down"></i> Order Now
                    </button>
                  </div>
                </section>

                

{/* <section>
                <Accordion defaultActiveKey="0" flush>
      <Accordion.Item eventKey="0">
        <Accordion.Header>Accordion Item #1</Accordion.Header>
        <Accordion.Body>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
          eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad
          minim veniam, quis nostrud exercitation ullamco laboris nisi ut
          aliquip ex ea commodo consequat. Duis aute irure dolor in
          reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla
          pariatur. Excepteur sint occaecat cupidatat non proident, sunt in
          culpa qui officia deserunt mollit anim id est laborum.
        </Accordion.Body>
      </Accordion.Item>
      <Accordion.Item eventKey="1">
        <Accordion.Header>Accordion Item #2</Accordion.Header>
        <Accordion.Body>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
          eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad
          minim veniam, quis nostrud exercitation ullamco laboris nisi ut
          aliquip ex ea commodo consequat. Duis aute irure dolor in
          reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla
          pariatur. Excepteur sint occaecat cupidatat non proident, sunt in
          culpa qui officia deserunt mollit anim id est laborum.
        </Accordion.Body>
      </Accordion.Item>
    </Accordion>
    </section> */}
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
