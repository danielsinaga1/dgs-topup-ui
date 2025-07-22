import { useNavigate } from "react-router-dom";
// import { HeaderMenu } from "./HomePage/Header/HeaderMenu";

import carouselML from "../assets/img/ml-bg.png";
// import carouselFF from '../assets/img/bg-img2.png';
import carouselPUBG from "../assets/img/pubgm-bg.png";
import carouselValorant from "../assets/img/valorant-bg.png";
import carouselGrowtopia from "../assets/img/growtopia-bg.png";
import { gameData, gamecard } from './data';
import { Carousel } from "react-bootstrap";
import GamePopular from "./GamePopular";
import Footer from "./HomePage/Footer/Footer";
import HeaderMenu from "./HomePage/Header/HeaderMenu";

interface Game {
  id: number;
  name: string;
  imgSrc: string;
  publisher: string;
  description: string;
}


// const gameData: Game[] = [
//   {
//     id: 1,
//     name: "Valorant",
//     imgSrc: cardValorant,
//     publisher: "Riot Games",
//     description: "First-person tactical shooter game.",
//   },
//   {
//     id: 2,
//     name: "Mobile Legends",
//     imgSrc: cardML,
//     publisher: "Moonton",
//     description: "Multiplayer Online Battle Arena (MOBA) game.",
//   },
//   {
//     id: 3,
//     name: "Free Fire",
//     imgSrc: cardFF,
//     publisher: "Garena",
//     description: "Battle Royale game with fast-paced action.",
//   },
//   {
//     id: 4,
//     name: "PUBG Mobile",
//     imgSrc: cardPUBG,
//     publisher: "PUBG Corporation",
//     description: "Battle Royale with tactical gameplay.",
//   },
//   {
//     id: 5,
//     name: "Growtopia",
//     imgSrc: cardGrowtopia,
//     publisher: "Ubisoft",
//     description: "Sandbox-style MMORPG with creativity-focused gameplay.",
//   },
// ];

const carouselGame: Game[] = [
  {
    id: 1,
    name: "Valorant",
    imgSrc: carouselValorant,
    publisher: "Riot Games",
    description: "First-person tactical shooter game.",
  },
  {
    id: 2,
    name: "Mobile Legends",
    imgSrc: carouselML,
    publisher: "Moonton",
    description: "Multiplayer Online Battle Arena (MOBA) game.",
  },

  {
    id: 3,
    name: "PUBG Mobile",
    imgSrc: carouselPUBG,
    publisher: "PUBG Corporation",
    description: "Battle Royale with tactical gameplay.",
  },
  {
    id: 4,
    name: "Growtopia",
    imgSrc: carouselGrowtopia,
    publisher: "Ubisoft",
    description: "Sandbox-style MMORPG with creativity-focused gameplay.",
  },
];

export function HomePage() {
  const navigate = useNavigate();

  const handleGameClick = (gameId: number) => {
    navigate(`/game-detail/${gameId}`);
  };

  const handleGameSelect = (id: string | number) => {
    // setSelectedGame(id); // Set the selected game ID
    navigate(`/game-detail/${id}`);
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

                <Carousel interval={3000} pause="hover" wrap={true}>
                  {carouselGame.map((item, index) => (
                    <Carousel.Item key={index}>
                      <img className="d-block w-100" src={item.imgSrc} />
                      {/* <Carousel.Caption>
                        <h3>{item.description}</h3>
                      </Carousel.Caption> */}
                    </Carousel.Item>
                  ))}
                </Carousel>
              </div>
            </div>
          </div>

          {/* Popular Games Section */}
          <div className="container">
            <div className="popular-section-header">
            
              <h5 className="popular-section-title"> <i className="fa-fire-flame-curved"></i>POPULER SEKARANG!</h5>
            </div>
            <p className="popular-section-description">Berikut adalah beberapa produk yang paling populer saat ini.</p>
            <div className="row">
              {gamecard.map((game) => (
                <GamePopular
                  key={game.id}
                  id={game.id}
                  title={game.gameTitle}
                  publisher={game.publisher}
                  image={game.gameLogo}
                  // selected={selectedGame === game.id}  // Check if the game is selected
                  onClick={handleGameSelect} // Pass the select handler
                />
              ))}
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
                      <div
                        className="list-games col-sm-6 col-md-4 mb-3"
                        key={game.id}
                      >
                        <div
                          className="games-list-items card"
                          onClick={() => handleGameClick(game.id)}
                          style={{ cursor: "pointer" }}
                        >
                          <img
                            src={game.imgSrc}
                            alt={game.name}
                            className="games-tile-img"
                          />

                          <div className="card-body text-center">
                            <h3 className="games-tile-title card-title">
                              {game.name}
                            </h3>
                            <h5 className="games-tile-publisher">
                              {game.publisher}
                            </h5>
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

      {/* <LogoCarousel logos={ewalletLogos} speed={0.5} highlightLatest={false} /> */}
      <Footer />
    </>
  );
}

export default HomePage;
