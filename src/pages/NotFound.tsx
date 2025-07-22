import { useContext } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import langContextObj from "../store/langContext";
import notFoundImage from "../assets/img/background-banner.jpg";
import Button from "../component/Admin/UI/button/Button";

function NotFound() {
  const { t } = useTranslation();
  const langCtx = useContext(langContextObj);
  
  return (
    <div
      className={`${
        langCtx.lang === "en"
          ? "notFound__container"
          : "notFound__container_rtl"
      }`}
    >
      <h1
        className={`notFound__title ${
          langCtx.lang === "fa" ? "notFound__title_rtl" : "notFound__title_ltr"
        }`}
      >
        404
      </h1>
      
      <h2
        className={`notFound__subtitle ${
          langCtx.lang === "fa" ? "notFound__title_rtl" : "notFound__title_ltr"
        }`}
      >
        {t("notFoundMsg")}
      </h2>
      
      <p className="notFound__subtitle">
        {langCtx.lang === "en" 
          ? "The page you're looking for doesn't exist or has been moved."
          : "الصفحة التي تبحث عنها غير موجودة أو تم نقلها."
        }
      </p>
      
        
      <div className="notFound__img">
        <img src={notFoundImage} alt="404 page" />
      </div>
      <Link to="/" className="notFound__button">
        <Button>{t("backToHome")}</Button>
      </Link>
    
    </div>
  );
}

export default NotFound;
