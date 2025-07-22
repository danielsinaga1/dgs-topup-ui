import React from "react";
import { useTranslation } from "react-i18next";
import classes from "./FormSection.module.scss";

interface FormSectionProps {
  title: string;
  children: React.ReactNode;
  titleClassName?: string;
  containerClassName?: string;
  headerClassName?: string;
  bodyClassName?: string;
  required?: boolean;
  help?: string;
  id?: string;
  number?: number;
}

/**
 * FormSection - A reusable section container for form elements
 * 
 * @param {FormSectionProps} props - Component props
 * @returns {JSX.Element} - Rendered component
 */
const FormSection: React.FC<FormSectionProps> = ({
  title,
  children,
  titleClassName = "",
  containerClassName = "",
  headerClassName = "",
  bodyClassName = "",
  required = false,
  help,
  id,
  number,
}) => {
  const { t } = useTranslation();
  const sectionId = id || title.toLowerCase().replace(/\s+/g, "-");

  return (
    <section 
      className={`${classes.form_section_container} ${containerClassName}`}
      aria-labelledby={`section-${sectionId}`}
    >
      <div className={`${classes.form_section_header} ${headerClassName}`}>
        {number !== undefined && (
          <div className={classes.section_number}>
            {number}
          </div>
        )}
        <div className={classes.title_container}>
          <h5 
            id={`section-${sectionId}`} 
            className={`${classes.form_section_title} ${titleClassName}`}
          >
            {t(title)}
            {required && <span className={classes.required_indicator}>*</span>}
          </h5>
          {help && (
            <div className={classes.help_text}>
              {t(help)}
            </div>
          )}
        </div>
      </div>
      <div className={`${classes.form_section_body} ${bodyClassName}`}>
        {children}
      </div>
    </section>
  );
};

export default React.memo(FormSection);