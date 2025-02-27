import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HeaderMenu } from './HomePage/Header/HeaderMenu';
import { Footer } from './HomePage/Footer/Footer';
import cardML from '../assets/img/ml-card.png';
import cardFF from '../assets/img/ff-card.png';
import cardPUBG from '../assets/img/pubgm-card.png';
import cardValorant from '../assets/img/valorant-card.png';
import cardGrowtopia from '../assets/img/growtopia-card.png';
import carouselML from '../assets/img/ml-bg.png';
// import carouselFF from '../assets/img/bg-img2.png';
import carouselPUBG from '../assets/img/pubgm-bg.png';
import carouselValorant from '../assets/img/valorant-bg.png';
import carouselGrowtopia from '../assets/img/growtopia-bg.png';

import { Carousel } from 'react-bootstrap';

interface Game {
  id: number;
  name: string;
  imgSrc: string;
  link: string;
  description: string;
}

const gameData: Game[] = [
  {
    id: 1,
    name: "Valorant",
    imgSrc: cardValorant,
    link: "topup-pages/gi.html",
    description: "First-person tactical shooter game.",
  },
  {
    id: 2,
    name: "Mobile Legends",
    imgSrc: cardML,
    link: "topup-pages/ml.html",
    description: "Multiplayer Online Battle Arena (MOBA) game.",
  },
  { 
    id: 3,
    name: "Free Fire",
    imgSrc: cardFF,
    link: "topup-pages/ff.html",
    description: "Battle Royale game with fast-paced action.",
  },
  {
    id: 4,
    name: "PUBG Mobile",
    imgSrc: cardPUBG,
    link: "topup-pages/pubgm.html",
    description: "Battle Royale with tactical gameplay.",
  },
  {
    id: 5,
    name: "Growtopia",
    imgSrc: cardGrowtopia,
    link: "topup-pages/pubgm.html",
    description: "Sandbox-style MMORPG with creativity-focused gameplay.",
  },
];


const carouselGame: Game[] = [
  {
    id: 1,
    name: "Valorant",
    imgSrc: carouselValorant,
    link: "topup-pages/gi.html",
    description: "First-person tactical shooter game.",
  },
  {
    id: 2,
    name: "Mobile Legends",
    imgSrc: carouselML,
    link: "topup-pages/ml.html",
    description: "Multiplayer Online Battle Arena (MOBA) game.",
  },
  
  {
    id: 3,
    name: "PUBG Mobile",
    imgSrc: carouselPUBG,
    link: "topup-pages/pubgm.html",
    description: "Battle Royale with tactical gameplay.",
  },
  {
    id: 4,
    name: "Growtopia",
    imgSrc: carouselGrowtopia,
    link: "topup-pages/pubgm.html",
    description: "Sandbox-style MMORPG with creativity-focused gameplay.",
  },
];



export function HomePage() {
  const navigate = useNavigate();


  const handleGameClick = (gameId: number) => {
    navigate(`/game-detail/${gameId}`);
  };

  return (
    <>
      <HeaderMenu />
      <div className="wrapper pt-4">
        <div className="container">
          {/* Banner Section */}
          <div className="col-lg-12 mt-2 mb-2" id="octa">
            <div className="octa-info">
              <div className="octa-banner_container">
                {/* <img src={carouselImage} alt="Promotional Banner" className="octa-banner" /> */}

                {/* React Bootstrap Carousel */}
               

                <Carousel interval={3000} pause="hover" wrap={true}>
                  {carouselGame.map((item, index) => (
                    <Carousel.Item key={index}>
                      <img
                        className="d-block w-100"
                        src={item.imgSrc}
                        
                      />
                      {/* <Carousel.Caption>
                        <h3>{item.description}</h3>
                      </Carousel.Caption> */}
                    </Carousel.Item>
                  ))}
                </Carousel>
              </div>
            </div>
          </div>

          {/* Games Selection Section */}
          <div className="col-lg-12 mt-2 mb-2" id="purchase-select">
            <div className="select-game">
              <div className="select-section_container">
                <div className="select-section_header">
                  <h5 className="select-section-title">Select Games</h5>
                </div>
                <div className="select-section-body">
                  <div className="games-container row">
                    {gameData.map((game) => (
                      <div className="list-games col-sm-6 col-md-4 mb-3" key={game.id}>
                        <div
                          className="games-list-items card"
                          onClick={() => handleGameClick(game.id)}
                          style={{ cursor: 'pointer' }}
                        >
                          <img
                            src={game.imgSrc}
                            alt={game.name}
                            className="games-tile-img card-img-top"
                          />
                          <div className="card-body text-center">
                            <h6 className="games-tile-title card-title">{game.name}</h6>
                            
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}

export default HomePage;
