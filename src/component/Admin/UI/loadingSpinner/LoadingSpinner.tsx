import React from "react";
import classes from "./LoadingSpinner.module.scss";
import loadingSpinnerGif from "../../../../assets/img/logo-mg.gif"; // Adjust the path as necessary
interface LoadingSpinnerProps {
  size?: "small" | "medium" | "large";
  alt?: string;
  overlay?: boolean;
  gifUrl?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = "medium",
  alt = "Loading...",
  overlay = false,
}) => {
  const sizeClass = classes[`spinner--${size}`] || "";
  const containerClass = overlay ? classes.spinner__overlay : classes.spinner__wrapper;

  return (
    <div className={containerClass}>
      <div className={`${classes.spinner} ${sizeClass}`}>
        <img
          src= {loadingSpinnerGif}
          alt={alt}
          className={classes.spinner__gif}
        />
      </div>
    </div>
  );
};

export default React.memo(LoadingSpinner);
