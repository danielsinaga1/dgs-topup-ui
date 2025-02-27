import { Link } from "react-router-dom"; // Import Link from react-router-dom for SPA navigation
import logoShop from '../../../assets/img/mgstore-logo.jpg'
export function HeaderMenu() {
  return (
    <header className="octa-header mb-5">
      <nav className="navbar shadow">
        <div className="nav-container container">
          <div className="d-flex">
            {/* Logo Section */}
            <Link to="/" className="logo">
              <img src= {logoShop} alt="MGSTORE Logo" />
              MGSTORE
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="d-flex nav-list">
            {/* Home Link for small screens */}
            <Link to="/" className="home d-lg-none">
              <i className="fa fa-home"></i> Home
            </Link>

            {/* Home Link for large screens */}
            <Link to="/" className="home d-none d-lg-block mx-auto">
              <i className="fa fa-home"></i>
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
