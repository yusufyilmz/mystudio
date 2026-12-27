import { Button } from "../../actions/button";
import { UiText } from "../../layout/locale";
import { cvSectionStyles } from "./cv-section-styles";

type CVSectionProps = {
  /** Where the CV PDF is served. */
  cvHref?: string;
  /** File name the browser saves the CV as. */
  cvFileName?: string;
};

export function CVSection({ cvHref = "/cv.pdf", cvFileName = "cv.pdf" }: CVSectionProps) {
  return (
    <section className={cvSectionStyles.section} id="cv">
      <div className={cvSectionStyles.panel}>
        <Button
          className={cvSectionStyles.download}
          download={cvFileName}
          href={cvHref}
          variant="primary"
        >
          <UiText english="Download CV" group="cvSection" message="downloadCv" />
        </Button>
        <div aria-hidden="true" className={cvSectionStyles.preview} data-slot="cv-document-preview">
          <div className={cvSectionStyles.paper}>
            <span className={cvSectionStyles.paperTitle}>CV</span>
            <span className={cvSectionStyles.paperSubheading} />
            <span className={cvSectionStyles.paperLine} />
            <span className={cvSectionStyles.paperLine} />
            <span className={cvSectionStyles.paperShortLine} />
            <span className={cvSectionStyles.paperSubheading} />
            <span className={cvSectionStyles.paperLine} />
            <span className={cvSectionStyles.paperShortLine} />
          </div>
        </div>
      </div>
    </section>
  );
}
