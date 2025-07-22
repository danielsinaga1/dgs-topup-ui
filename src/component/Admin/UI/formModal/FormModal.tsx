import React, { ReactNode } from "react";
import ReactDom from "react-dom";
import { useTranslation } from "react-i18next";
import classes from "./FormModal.module.scss";
import Button from "../button/Button";
import Card from "../card/Card";

// Backdrop component
interface IBackdrop {
  onConfirm: () => void;
}

const Backdrop: React.FC<IBackdrop> = (props) => {
  return <div className={classes.backdrop} onClick={props.onConfirm}></div>;
};

interface IModal {
  title: string;
  onConfirm: () => void;
  onCancel: () => void;
  children?: ReactNode;
  confirmDisabled?: boolean;
  confirmText?: string;
}

const ModalOverlay: React.FC<IModal> = (props) => {
  const { t } = useTranslation();
  
  return (
    <Card>
      <div className={classes.modal}>
        <header className={classes.header}>
          <h3>{props.title}</h3>
        </header>
        <div className={classes.content}>
          {props.children} {/* Render dynamic children passed to the modal */}
        </div>
        <footer className={classes.actions}>
          <Button outline={true} onClick={props.onCancel}>
            {t("cancel")}
          </Button>
          <Button 
            onClick={props.onConfirm}
            disabled={props.confirmDisabled}
          >
            {props.confirmText || t("submit")}
          </Button>
        </footer>
      </div>
    </Card>
  );
};

const FormModal: React.FC<IModal> = (props) => {
  const backdropRoot = document.getElementById("backdrop-root") as HTMLElement;
  const modalOverlay = document.getElementById("overlay-root") as HTMLElement;
  
  return (
    <>
      {ReactDom.createPortal(
        <Backdrop onConfirm={props.onCancel} />,
        backdropRoot
      )}
      {ReactDom.createPortal(
        <ModalOverlay
          title={props.title}
          onConfirm={props.onConfirm}
          onCancel={props.onCancel}
          confirmDisabled={props.confirmDisabled}
          confirmText={props.confirmText}
        >
          {props.children} {/* Pass down children */}
        </ModalOverlay>,
        modalOverlay
      )}
    </>
  );
};

export default FormModal;