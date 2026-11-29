# Project guidelines

## Run and build

From the project directory on Windows, run `python build.py --serve`, then open http://127.0.0.1:4173/. Ctrl+C stops the server. Use the same URL and browser profile on later visits to retain progress. An alternative port can be selected with `--port`. Building requires Python 3 and its standard library.

Run `python build.py` to refresh the standalone site in `dist/`. The application uses HTML, CSS, and plain JavaScript and includes its own artwork. No package installation, login, remote fonts, or API credentials are required. Progress is stored under `wireline-atlas.progress.v1` in browser local storage. Clearing site data also clears progress.

## Content and evidence

- Write original English explanations for a mechanical engineering graduate beginning petrophysics. Start with the well decision, define each new abbreviation and connect each reading to the next question.
- Link a technical claim to a stable source ID and a verified printed page or section. Keep the precise locator in the claim and the source metadata in the library. If the export has lost a formula, image or page layout, record the limitation. Use the source index to resolve different terminology and section numbering.
- Differentiate observations, interpretations, assumptions and uncertainties. State what a sensor responds to before identifying a rock or fluid. Give units and physical meaning for numerical examples.
- The continuous well scenario, round-number examples, analogies, and drawings are original instructional material. Each analogy needs a concrete point of correspondence and a physical limit.
- Treat dated equipment and company practices as historical. Field safety content in this release teaches hazard recognition and escalation. Current field instructions and recruiting requirements need separate authoritative evidence.
- Keep source documents in the learner’s local reference collection. Include only bibliographic metadata, short locators and original teaching material in the build.

## Application conventions

- Edit `content/journeys.json` for the ordered roadmap. Each stable journey ID has a title, summary, core question, opening, cited concepts, glossary terms, analogy, objective, topics and bridge.
- Edit `content/glossary.json` and `content/sources.json` to reuse definitions and reference records. Source IDs are stable across the website and documentation. Keep the original title in bibliographic records.
- Keep reading data independent of page rendering in `ui/app.js`. Navigation uses hash routes, so direct links and browser history work on a static local server.
- Keep original icon paths and small illustrative sketches in `ui/art.js`, larger drawings in `assets/`, and responsive layout in `ui/styles.css`. Edit source files and regenerate `dist/`.
- Maintain lessons and questions together in content/course-N.json. Preserve question IDs and the lesson numbering used in stored progress. Attach locators to every lesson and assessment, and label synthetic values explicitly. Store lesson SVGs inside assets/journey-N/. The build validates question keys, source IDs, lesson references and SVG files. Refresh both asset and assessment indexes after content changes.
- Before release, build the site, visit all eight readings, follow source links, check mobile navigation, and confirm completion persists after reloading. Keep the roadmap, inventory and content progress documents aligned with the implemented release.

## Expanded platform

ui/study.js renders lessons, study progress and simulations. ui/quiz.js manages practice and exams. Browser key wireline-atlas.study.v2 stores reading milestones and the most recent graded answers. An exam saves its responses together at completion. Validate numerical answer keys with independent arithmetic and test all seven input formats before release.

Write formula cards in content/formulas.json. The local build renders the supported LaTeX subset to native MathML using formula_math.py. Use LaTeX delimiters for inline equations in supported lesson prose and question text. Use one or two concise bold phrases per explanatory paragraph. Check the numerical substitutions and cite the source or label the derivation.
