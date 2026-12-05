/* Phone Screen Test — site glue (loaded BEFORE screen-test-assets/app.js).
   The plugin app.js is used byte-identical. This file only:
   1. Seeds the saved test selection WITHOUT "white-screen", so the
      standalone White Screen test is never a default-selected test.
      White still runs as the FIRST colour of the Solid Color group
      (white, black, red, green, blue, gray) — exactly as Usman asked.
   2. Removes the "White Screen" row from the plugin's individual-test
      picker, so it never appears as a standalone entry.
   3. Re-implements "Select all" in the picker without white-screen.
   4. Wires the homepage's own buttons: the all-tests list below the
      tool (each button runs that one test) and the Solid Color group
      button (runs the whole colour cycle, white first). */
(function () {
  "use strict";
  var WHITE_ID = "white-screen";
  var STORAGE_KEY = "screenTestSelection.v1";
  // Default-selected tests in the plugin (def:true), minus white-screen.
  var DEFAULT_SELECTED = ["dead-pixel", "stuck-pixel", "black-screen",
    "red-screen", "green-screen", "blue-screen", "gray-screen",
    "color-test", "contrast-test", "brightness-test", "screen-uniformity",
    "backlight-bleed", "touch-coverage", "touch-test", "refresh-rate",
    "burn-in"];

  function seedSelection() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.indexOf(WHITE_ID) !== -1) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(
            arr.filter(function (id) { return id !== WHITE_ID; })));
        }
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SELECTED));
      }
    } catch (e) { /* storage unavailable — the row removal below still applies */ }
  }
  seedSelection(); // runs at parse time, before app.js boots and reads storage

  function removeWhiteRow() {
    var row = document.querySelector(
      '#categories-container .test-row[data-id="' + WHITE_ID + '"]');
    if (row) row.remove();
  }

  function runSingle(id) {
    var cat = document.getElementById("category-screen");
    var sel = document.getElementById("selection-screen");
    var noneBtn = document.getElementById("select-none-btn");
    var row = document.querySelector(
      '#categories-container .test-row[data-id="' + id + '"]');
    var startBtn = document.getElementById("start-test-btn");
    if (!row || !noneBtn || !startBtn) return;
    if (cat) cat.classList.add("hidden");
    if (sel) sel.classList.remove("hidden");
    noneBtn.click();   // clear the saved selection
    row.click();       // select only this one test
    startBtn.click();  // start the runner with just this test
  }

  function runGroupByLabel(label) {
    // Translated pages: match the Solid Color card by its group key,
    // not by its (translated) visible label.
    var keyCard = document.querySelector(
      '#category-grid [data-group="solid-color"]');
    if (keyCard) { keyCard.click(); return; }
    var cards = document.querySelectorAll("#category-grid > *");
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].textContent.indexOf(label) !== -1) {
        cards[i].click();
        return;
      }
    }
  }

  function wire() {
    // All-tests list below the tool.
    var list = document.getElementById("all-tests");
    if (list) {
      list.addEventListener("click", function (e) {
        var b = e.target.closest
          ? e.target.closest("[data-test-id],[data-group-label]") : null;
        if (!b) return;
        if (b.hasAttribute("data-group-label")) {
          runGroupByLabel(b.getAttribute("data-group-label"));
        } else {
          runSingle(b.getAttribute("data-test-id"));
        }
      });
    }
    // "Select Individual Tests" button beside Start.
    var selBtn = document.getElementById("pstSelectBtn");
    if (selBtn) {
      selBtn.addEventListener("click", function () {
        var link = document.getElementById("show-individual-tests-link");
        if (link) link.click();
        var app = document.getElementById("screen-test-app");
        if (app && app.scrollIntoView) app.scrollIntoView({ behavior: "smooth" });
      });
    }
    // "Select all" in the plugin picker: re-implement without white-screen.
    // Capture-phase listener on document runs before the plugin's own
    // button listener, so stopPropagation keeps white out of the selection.
    document.addEventListener("click", function (e) {
      var btn = e.target && e.target.closest
        ? e.target.closest("#select-all-btn") : null;
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      var rows = document.querySelectorAll(
        "#categories-container .test-row");
      rows.forEach(function (row) {
        if (row.dataset.id === WHITE_ID) return;
        if (!row.classList.contains("selected")) row.click();
      });
    }, true);
    // Remove the White Screen row after the plugin builds the picker,
    // and keep watching in case it is rebuilt.
    var container = document.getElementById("categories-container");
    if (container && window.MutationObserver) {
      new MutationObserver(removeWhiteRow).observe(container,
        { childList: true, subtree: true });
    }
    setTimeout(removeWhiteRow, 0);
    removeWhiteRow();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      setTimeout(wire, 0); // after the plugin boot (registered after us)
    });
  } else {
    setTimeout(wire, 0);
  }
})();

/* ---- In-tool strings for this language page (relabelling layer) ----
   The plugin renders picker rows, category cards, the runner chip and
   the results screen in English. This observes #screen-test-app and
   swaps those visible strings for the translations below. Matching is
   by data-id / data-group key, so the tool keeps working exactly. */
(function () {
  "use strict";
  var I18N = {
  "testNameEN": {
    "test-pattern": "Test Pattern",
    "dead-pixel": "Dead Pixel Test",
    "stuck-pixel": "Stuck Pixel Test",
    "sub-pixel": "Sub-Pixel Test",
    "pixel-grid": "Pixel Grid",
    "black-screen": "Black Screen",
    "red-screen": "Red Screen",
    "green-screen": "Green Screen",
    "blue-screen": "Blue Screen",
    "gray-screen": "Gray Screen",
    "color-test": "Color Test",
    "color-distances": "Color Distances",
    "color-accuracy": "Color Accuracy",
    "gradients": "Gradients",
    "gradient-banding": "Gradient Banding",
    "contrast-test": "Contrast Test",
    "gamma-test": "Gamma Test",
    "color-saturation": "Color Saturation Test",
    "brightness-test": "Brightness Test",
    "brightness-uniformity": "Brightness Uniformity",
    "screen-uniformity": "Screen Uniformity",
    "gray-uniformity": "Gray Uniformity",
    "backlight-bleed": "Backlight Bleed Test",
    "light-leakage": "Light Leakage Test",
    "clouding-test": "Clouding Test",
    "touch-coverage": "Touch Coverage Test",
    "touch-test": "Touch Test",
    "multi-touch": "Multi-Touch Test",
    "touch-accuracy": "Touch Accuracy Test",
    "touch-sensitivity": "Touch Sensitivity Test",
    "touch-grid": "Touch Grid Test",
    "touch-line": "Touch Line Test",
    "edge-touch": "Edge Touch Test",
    "corner-touch": "Corner Touch Test",
    "dead-touch-zone": "Dead Touch Zone Test",
    "ghost-touch": "Ghost Touch Test",
    "touch-latency": "Touch Latency Test",
    "refresh-rate": "Refresh Rate Test",
    "motion-test": "Motion Test",
    "ghosting-test": "Ghosting Test",
    "motion-blur": "Motion Blur Test",
    "frame-skipping": "Frame Skipping Test",
    "response-time": "Response Time Test",
    "sharpness-test": "Sharpness Test",
    "resolution-test": "Resolution Test",
    "viewing-angle": "Viewing Angle Test",
    "moire-test": "Moiré Pattern Test",
    "checkerboard-test": "Checkerboard Test",
    "fine-lines-test": "Fine Lines Test",
    "text-sharpness": "Text Sharpness Test",
    "burn-in": "Burn-In Test",
    "image-retention": "Image Retention Test",
    "oled-black-level": "OLED Black Level Test",
    "oled-gray": "OLED Gray Test",
    "screen-orientation": "Screen Orientation Test",
    "auto-rotate": "Auto-Rotate Test"
  },
  "testDescEN": {
    "test-pattern": "Cycles through color bars, grayscale steps and a pixel grid in one pass — a quick first look at your panel before running individual tests.",
    "dead-pixel": "Displays solid colors edge-to-edge so you can look for pixels that stay black or don&#x27;t display any color at all — a sign of a dead pixel.",
    "stuck-pixel": "Shows the same pure colors as the dead pixel test. Look for a pixel that stays lit in one color (often red, green or blue) no matter what&#x27;s on screen — that&#x27;s a stuck pixel, not a dead one.",
    "sub-pixel": "Zooms into thin repeating red, green and blue stripes so you can inspect individual sub-pixels for discoloration or damage.",
    "pixel-grid": "Displays a high-contrast one-pixel grid across the whole screen, useful for spotting alignment, scaling or panel-uniformity issues.",
    "black-screen": "Fills the screen with pure black (#000000) — the classic way to check for backlight bleed, light leakage and stuck sub-pixels.",
    "red-screen": "Fills the screen with pure red (#FF0000) to help reveal dead or stuck pixels and red sub-pixel issues.",
    "green-screen": "Fills the screen with pure green (#00FF00) — the color the human eye is most sensitive to, making pixel defects easiest to spot.",
    "blue-screen": "Fills the screen with pure blue (#0000FF) to help reveal dead or stuck pixels and blue sub-pixel issues.",
    "gray-screen": "Cycles through several flat gray levels. Gray makes uneven tint, dirty pixels and panel blemishes far more visible than white or black alone.",
    "color-test": "Shows a full grid of saturated hues across the spectrum so you can check for color casts, dead pixels of a specific color, or panel-wide tint.",
    "color-distances": "Places subtly different, closely related colors side by side. If neighboring swatches look identical, your display may struggle with fine color separation.",
    "color-accuracy": "Displays familiar reference colors — skin tone, sky blue, grass green, warm white — so you can judge whether colors look natural rather than shifted.",
    "gradients": "Shows smooth black-to-white and red/green/blue gradients. Tap to cycle. Look for smooth transitions rather than visible steps or color shifts.",
    "gradient-banding": "A slow, wide grayscale gradient designed to expose banding — visible stripes where there should be a smooth transition, often caused by a limited color depth or poor scaling.",
    "contrast-test": "Displays adjoining black and white blocks at different sizes so you can judge how crisply your display separates the darkest and brightest tones.",
    "gamma-test": "Shows striped patches next to flat gray reference patches at common gamma values. The patch where the stripes visually blend into the flat gray at a normal viewing distance indicates your display&#x27;s gamma.",
    "color-saturation": "Shows the same hues at increasing saturation levels, from washed-out to fully saturated, to help you judge color vibrancy and any clipping at high saturation.",
    "brightness-test": "Displays a row of gray steps from near-black to near-white so you can check that every brightness level is distinguishable from its neighbors.",
    "brightness-uniformity": "Fills the screen with flat white and overlays a faint grid so you can compare brightness across corners, edges and center for uneven backlighting.",
    "screen-uniformity": "Cycles through gray, white and black full-screen fills to help you spot patchy or uneven areas across the whole panel.",
    "gray-uniformity": "A flat mid-gray fill — the tone that most readily reveals tinting, blotches or panel unevenness that pure white or black can hide.",
    "backlight-bleed": "Fills the screen with pure black. In a dark room, look for glowing patches near the edges or corners — a sign of backlight bleed on LCD panels.",
    "light-leakage": "Similar to the backlight bleed test — a full black screen for inspecting light escaping around the bezel or edges of the panel in a dark room.",
    "clouding-test": "Shows dark gray fills in a dim room, helping reveal &#x27;clouding&#x27; — soft, uneven cloud-like patches of lighter backlight bleeding through dark scenes.",
    "touch-coverage": "Swipe your finger continuously across the whole grid — every cell it passes over turns green. Any cell left dark after a full pass may be a dead touch zone. Tap Reset to try again.",
    "touch-test": "Tap anywhere on the screen. Each tap leaves a mark so you can confirm the touch layer is registering input across the whole surface.",
    "multi-touch": "Place several fingers on the screen at once. Each detected touch point is labeled (Finger 1, Finger 2...) so you can verify simultaneous multi-touch tracking.",
    "touch-accuracy": "Tap the center of each target as precisely as you can. Consistent offset between where you tap and where it registers suggests a touch calibration issue.",
    "touch-sensitivity": "Try both light and firm taps across the screen. Note any areas that need extra pressure to register — browsers can&#x27;t measure pressure directly, so this is a manual comparison.",
    "touch-grid": "Tap every cell in the grid to find touch zones that don&#x27;t respond. Tested cells turn green, and coordinates plus response time are shown for each tap.",
    "touch-line": "Drag your finger continuously across the entire screen. Gaps or jumps in the drawn line can reveal areas where touch tracking breaks down.",
    "edge-touch": "Tap along the thin zones running down each edge of the screen — edges are the most common place for touch digitizers to lose accuracy.",
    "corner-touch": "Tap each of the four corner zones. Corners are especially prone to reduced touch sensitivity or dead zones on some devices.",
    "dead-touch-zone": "A finer touch grid covering the full screen. Any cell that stays untested after you&#x27;ve tried tapping it may be a dead touch zone.",
    "ghost-touch": "Place the device down and don&#x27;t touch the screen. This watches for touch events registering on their own — a possible sign of ghost touch. A browser can only observe and log this; it can&#x27;t diagnose the hardware cause.",
    "touch-latency": "Tap the target repeatedly. This measures the time between your tap event and the next rendered frame — an approximate, browser-level figure, not a hardware latency measurement.",
    "refresh-rate": "Runs a smooth animation and measures frames rendered per second using the browser&#x27;s own timing. This is an approximate software estimate, not an exact hardware Hz reading.",
    "motion-test": "Moves a high-contrast object smoothly across the screen so you can visually judge how fluid motion looks on your display.",
    "ghosting-test": "Moves a sharp-edged shape quickly across a contrasting background. A trailing shadow behind it can indicate pixel response ghosting.",
    "motion-blur": "Similar fast-moving pattern to the ghosting test, focused on judging overall blur during motion rather than a single trailing edge.",
    "frame-skipping": "Displays a moving pattern with a live measured frame-rate counter, so stutters or dropped frames are both visible and roughly quantified.",
    "response-time": "Alternates a fast-moving black/white edge so you can visually inspect for smearing or trailing associated with slow pixel response time.",
    "sharpness-test": "Shows a radial star-burst pattern of fine lines converging at the center — a classic way to judge sharpness and detect scaling blur.",
    "resolution-test": "Shows a fine 1-pixel checkerboard alongside your browser-reported screen resolution and pixel ratio, to help confirm your display is running at its native resolution.",
    "viewing-angle": "Displays high-contrast color bands. View the screen from different angles — left, right, above and below — and note where colors shift or wash out.",
    "moire-test": "Displays fine repeating diagonal lines, which can reveal moiré interference patterns caused by scaling or panel-pitch mismatches.",
    "checkerboard-test": "An alternating black-and-white checkerboard, useful for spotting scaling artifacts, uneven pixels or sharpening halos.",
    "fine-lines-test": "Shows sets of 1px, 2px and 3px lines in both orientations so you can judge how crisply your display renders fine detail.",
    "text-sharpness": "Displays sample text at a range of sizes so you can check for blurriness, fringing or poor sub-pixel text rendering.",
    "burn-in": "Cycles through solid colors and patterns that can help reveal persistent image retention or burn-in, especially on OLED panels.",
    "image-retention": "Shows a static high-contrast pattern briefly, then switches to flat gray and white so you can visually inspect for a lingering ghost image.",
    "oled-black-level": "Cycles through near-black shades just above true black, useful on OLED panels for spotting uneven black levels or faint glow.",
    "oled-gray": "Cycles through dark-to-mid gray tones, a range where OLED panels can sometimes show banding or slight color tinting.",
    "screen-orientation": "Reads your device&#x27;s current orientation (portrait or landscape) using the browser&#x27;s Screen Orientation API and displays it live as you rotate.",
    "auto-rotate": "Rotate your physical device and watch whether the reported orientation updates automatically — confirming your device&#x27;s auto-rotate is working."
  },
  "testName": {
    "test-pattern": "Testmuster",
    "dead-pixel": "Dead-Pixel-Test",
    "stuck-pixel": "Stuck-Pixel-Test",
    "sub-pixel": "Subpixel-Test",
    "pixel-grid": "Pixelraster",
    "black-screen": "Schwarzer Bildschirm",
    "red-screen": "Roter Bildschirm",
    "green-screen": "Grüner Bildschirm",
    "blue-screen": "Blauer Bildschirm",
    "gray-screen": "Grauer Bildschirm",
    "color-test": "Farbtest",
    "color-distances": "Farbabstände",
    "color-accuracy": "Farbgenauigkeit",
    "gradients": "Farbverläufe",
    "gradient-banding": "Banding-Test",
    "contrast-test": "Kontrasttest",
    "gamma-test": "Gamma-Test",
    "color-saturation": "Farbsättigungstest",
    "brightness-test": "Helligkeitstest",
    "brightness-uniformity": "Helligkeits-Gleichmäßigkeit",
    "screen-uniformity": "Bildschirm-Gleichmäßigkeit",
    "gray-uniformity": "Grau-Gleichmäßigkeit",
    "backlight-bleed": "Backlight-Bleeding-Test",
    "light-leakage": "Lichtaustritts-Test",
    "clouding-test": "Clouding-Test",
    "touch-coverage": "Touch-Abdeckungstest",
    "touch-test": "Touch-Test",
    "multi-touch": "Multi-Touch-Test",
    "touch-accuracy": "Touch-Genauigkeitstest",
    "touch-sensitivity": "Touch-Empfindlichkeitstest",
    "touch-grid": "Touch-Rastertest",
    "touch-line": "Touch-Linientest",
    "edge-touch": "Kanten-Touch-Test",
    "corner-touch": "Ecken-Touch-Test",
    "dead-touch-zone": "Touch-Totzonen-Test",
    "ghost-touch": "Geister-Touch-Test",
    "touch-latency": "Touch-Latenztest",
    "refresh-rate": "Bildwiederholraten-Test",
    "motion-test": "Bewegungstest",
    "ghosting-test": "Ghosting-Test",
    "motion-blur": "Bewegungsunschärfe-Test",
    "frame-skipping": "Frame-Skipping-Test",
    "response-time": "Reaktionszeit-Test",
    "sharpness-test": "Schärfetest",
    "resolution-test": "Auflösungstest",
    "viewing-angle": "Blickwinkel-Test",
    "moire-test": "Moiré-Test",
    "checkerboard-test": "Schachbrett-Test",
    "fine-lines-test": "Feine-Linien-Test",
    "text-sharpness": "Textschärfe-Test",
    "burn-in": "Burn-in-Test",
    "image-retention": "Image-Retention-Test",
    "oled-black-level": "OLED-Schwarzwert-Test",
    "oled-gray": "OLED-Grau-Test",
    "screen-orientation": "Bildschirmausrichtungs-Test",
    "auto-rotate": "Auto-Rotate-Test"
  },
  "testDesc": {
    "test-pattern": "Läuft in einem Durchgang durch Farbbalken, Graustufen und ein Pixelraster — ein schneller erster Blick auf dein Panel vor den einzelnen Tests.",
    "dead-pixel": "Füllt den Bildschirm mit Vollfarben von Rand zu Rand, damit du nach Pixeln suchen kannst, die schwarz bleiben oder gar keine Farbe zeigen — ein Zeichen für einen toten Pixel.",
    "stuck-pixel": "Zeigt dieselben reinen Farben wie der Dead-Pixel-Test. Achte auf einen Pixel, der in einer Farbe leuchtet (oft Rot, Grün oder Blau), egal was auf dem Bildschirm ist — das ist ein hängender Pixel, kein toter.",
    "sub-pixel": "Zoomt in dünne, sich wiederholende rote, grüne und blaue Streifen, damit du einzelne Subpixel auf Verfärbungen oder Schäden prüfen kannst.",
    "pixel-grid": "Zeigt ein kontrastreiches Ein-Pixel-Raster auf dem ganzen Bildschirm, nützlich zum Erkennen von Ausrichtungs-, Skalierungs- oder Panel-Problemen.",
    "black-screen": "Füllt den Bildschirm mit reinem Schwarz (#000000) — der klassische Weg, um Backlight-Bleeding, Lichtaustritt und hängende Subpixel zu prüfen.",
    "red-screen": "Füllt den Bildschirm mit reinem Rot (#FF0000), um tote oder hängende Pixel und Probleme des roten Subpixels sichtbar zu machen.",
    "green-screen": "Füllt den Bildschirm mit reinem Grün (#00FF00) — die Farbe, für die das menschliche Auge am empfindlichsten ist, sodass Pixelfehler am leichtesten auffallen.",
    "blue-screen": "Füllt den Bildschirm mit reinem Blau (#0000FF), um tote oder hängende Pixel und Probleme des blauen Subpixels sichtbar zu machen.",
    "gray-screen": "Läuft durch mehrere flache Graustufen. Grau macht ungleichmäßige Tönung, schmutzige Pixel und Panelflecken deutlich sichtbarer als Weiß oder Schwarz allein.",
    "color-test": "Zeigt ein volles Raster gesättigter Farbtöne aus dem ganzen Spektrum, damit du Farbstiche, tote Pixel einer bestimmten Farbe oder einen panelweiten Farbstich prüfen kannst.",
    "color-distances": "Stellt dezent unterschiedliche, eng verwandte Farben nebeneinander. Wenn benachbarte Farbfelder identisch aussehen, hat dein Display möglicherweise Probleme mit feiner Farbtrennung.",
    "color-accuracy": "Zeigt vertraute Referenzfarben — Hautton, Himmelblau, Grasgrün, Warmweiß — damit du beurteilen kannst, ob Farben natürlich oder verschoben wirken.",
    "gradients": "Zeigt weiche Schwarz-Weiß- und Rot/Grün/Blau-Verläufe. Tippe zum Wechseln. Achte auf weiche Übergänge statt sichtbare Stufen oder Farbverschiebungen.",
    "gradient-banding": "Ein langsamer, breiter Graustufenverlauf, der Banding sichtbar macht — sichtbare Streifen, wo ein weicher Übergang sein sollte, oft verursacht durch begrenzte Farbtiefe oder schlechte Skalierung.",
    "contrast-test": "Zeigt aneinandergrenzende Schwarz- und Weißblöcke in verschiedenen Größen, damit du beurteilen kannst, wie klar dein Display dunkelste und hellste Töne trennt.",
    "gamma-test": "Zeigt Streifenfelder neben flachen grauen Referenzfeldern mit gängigen Gamma-Werten. Das Feld, in dem die Streifen aus normalem Abstand optisch mit dem flachen Grau verschmelzen, zeigt das Gamma deines Displays an.",
    "color-saturation": "Zeigt dieselben Farbtöne mit steigender Sättigung, von blass bis voll gesättigt, damit du Farbbrillanz beurteilen und Clipping bei hoher Sättigung erkennen kannst.",
    "brightness-test": "Zeigt eine Reihe von Graustufen von fast Schwarz bis fast Weiß, damit du prüfen kannst, ob jede Helligkeitsstufe von ihren Nachbarn unterscheidbar ist.",
    "brightness-uniformity": "Füllt den Bildschirm mit flachem Weiß und legt ein feines Raster darüber, damit du die Helligkeit an Ecken, Rändern und in der Mitte vergleichen und ungleichmäßige Ausleuchtung erkennen kannst.",
    "screen-uniformity": "Läuft durch graue, weiße und schwarze Vollbildfüllungen, damit du fleckige oder ungleichmäßige Bereiche auf dem ganzen Panel erkennen kannst.",
    "gray-uniformity": "Eine flache mittelgraue Füllung — der Ton, der Tönung, Flecken oder Panel-Ungleichmäßigkeit am ehesten zeigt, die reines Weiß oder Schwarz verbergen können.",
    "backlight-bleed": "Füllt den Bildschirm mit reinem Schwarz. Suche in einem dunklen Raum nach leuchtenden Flecken an Rändern oder Ecken — ein Zeichen für Backlight-Bleeding bei LCD-Panels.",
    "light-leakage": "Ähnlich wie der Backlight-Bleeding-Test — ein komplett schwarzer Bildschirm, um in einem dunklen Raum Licht zu prüfen, das um den Rahmen oder die Ränder des Panels austritt.",
    "clouding-test": "Zeigt dunkelgraue Füllungen in einem abgedunkelten Raum und hilft, «Clouding» zu erkennen — weiche, ungleichmäßige wolkenartige Flecken hellerer Hintergrundbeleuchtung, die durch dunkle Szenen scheinen.",
    "touch-coverage": "Wische mit dem Finger ohne Unterbrechung über das ganze Raster — jede Zelle, über die du streichst, wird grün. Jede Zelle, die nach einem kompletten Durchgang dunkel bleibt, kann eine tote Touch-Zone sein. Tippe auf Zurücksetzen, um es erneut zu versuchen.",
    "touch-test": "Tippe auf eine beliebige Stelle des Bildschirms. Jeder Tipp hinterlässt eine Markierung, damit du bestätigen kannst, dass die Touch-Ebene Eingaben auf der ganzen Fläche registriert.",
    "multi-touch": "Lege mehrere Finger gleichzeitig auf den Bildschirm. Jeder erkannte Touch-Punkt wird beschriftet (Finger 1, Finger 2 …), damit du gleichzeitiges Multi-Touch-Tracking prüfen kannst.",
    "touch-accuracy": "Tippe so genau wie möglich in die Mitte jedes Ziels. Ein gleichbleibender Versatz zwischen Tipp- und Registrierungsort deutet auf ein Touch-Kalibrierungsproblem hin.",
    "touch-sensitivity": "Probiere leichte und feste Tipps auf dem ganzen Bildschirm aus. Merke dir Stellen, die extra Druck zum Registrieren brauchen — Browser können Druck nicht direkt messen, es ist also ein manueller Vergleich.",
    "touch-grid": "Tippe jede Zelle im Raster an, um Touch-Zonen zu finden, die nicht reagieren. Getestete Zellen werden grün, und Koordinaten plus Reaktionszeit werden für jeden Tipp angezeigt.",
    "touch-line": "Ziehe deinen Finger ohne Unterbrechung über den gesamten Bildschirm. Lücken oder Sprünge in der gezeichneten Linie können Stellen zeigen, an denen das Touch-Tracking aussetzt.",
    "edge-touch": "Tippe entlang der schmalen Zonen an jedem Bildschirmrand — Ränder sind der häufigste Ort, an dem Touch-Digitizer an Genauigkeit verlieren.",
    "corner-touch": "Tippe jede der vier Eckzonen an. Ecken sind bei manchen Geräten besonders anfällig für verringerte Touch-Empfindlichkeit oder tote Zonen.",
    "dead-touch-zone": "Ein feineres Touch-Raster über den ganzen Bildschirm. Jede Zelle, die nach dem Antippen ungetestet bleibt, kann eine tote Touch-Zone sein.",
    "ghost-touch": "Lege das Gerät hin und berühre den Bildschirm nicht. Dies beobachtet, ob sich Touch-Ereignisse von selbst registrieren — ein mögliches Zeichen für Geister-Touch. Ein Browser kann dies nur beobachten und protokollieren; er kann die Hardware-Ursache nicht diagnostizieren.",
    "touch-latency": "Tippe wiederholt auf das Ziel. Dies misst die Zeit zwischen deinem Tipp-Ereignis und dem nächsten gerenderten Frame — ein ungefährer Wert auf Browser-Ebene, keine Hardware-Latenzmessung.",
    "refresh-rate": "Spielt eine flüssige Animation ab und misst gerenderte Frames pro Sekunde mit dem Timing des Browsers. Dies ist eine ungefähre Software-Schätzung, keine exakte Hardware-Hz-Angabe.",
    "motion-test": "Bewegt ein kontrastreiches Objekt flüssig über den Bildschirm, damit du visuell beurteilen kannst, wie flüssig Bewegung auf deinem Display aussieht.",
    "ghosting-test": "Bewegt eine scharfkantige Form schnell über einen kontrastreichen Hintergrund. Ein Schatten hinter ihr kann auf Ghosting durch Pixelreaktion hindeuten.",
    "motion-blur": "Ähnliches schnell bewegtes Muster wie beim Ghosting-Test, mit Fokus auf die Beurteilung der allgemeinen Unschärfe bei Bewegung statt einer einzelnen nachziehenden Kante.",
    "frame-skipping": "Zeigt ein bewegtes Muster mit einem live gemessenen Bildraten-Zähler, sodass Ruckler oder ausgelassene Frames sichtbar und grob quantifiziert werden.",
    "response-time": "Wechselt eine schnelle schwarz-weiße Kante, damit du visuell auf Schlieren oder Nachziehen bei langsamer Pixelreaktionszeit prüfen kannst.",
    "sharpness-test": "Zeigt ein radiales Sternmuster feiner Linien, die in der Mitte zusammenlaufen — ein klassischer Weg, Schärfe zu beurteilen und Skalierungsunschärfe zu erkennen.",
    "resolution-test": "Zeigt ein feines 1-Pixel-Schachbrett zusammen mit deiner vom Browser gemeldeten Bildschirmauflösung und Pixeldichte, um zu bestätigen, dass dein Display in nativer Auflösung läuft.",
    "viewing-angle": "Zeigt kontrastreiche Farbbänder. Betrachte den Bildschirm aus verschiedenen Winkeln — links, rechts, oben und unten — und merke dir, wo Farben sich verschieben oder verblassen.",
    "moire-test": "Zeigt feine, sich wiederholende diagonale Linien, die Moiré-Muster durch Skalierung oder Panel-Abweichungen sichtbar machen können.",
    "checkerboard-test": "Ein abwechselndes Schwarz-Weiß-Schachbrett, nützlich zum Erkennen von Skalierungsartefakten, ungleichmäßigen Pixeln oder Schärfe-Halos.",
    "fine-lines-test": "Zeigt Sätze von 1px-, 2px- und 3px-Linien in beiden Richtungen, damit du beurteilen kannst, wie scharf dein Display feine Details wiedergibt.",
    "text-sharpness": "Zeigt Beispieltext in verschiedenen Größen, damit du auf Unschärfe, Farbsäume oder schlechtes Subpixel-Text-Rendering prüfen kannst.",
    "burn-in": "Läuft durch Vollfarben und Muster, die helfen können, dauerhafte Bildretention oder Burn-in sichtbar zu machen, besonders bei OLED-Panels.",
    "image-retention": "Zeigt kurz ein statisches kontrastreiches Muster und wechselt dann zu flachem Grau und Weiß, damit du visuell auf ein nachbleibendes Geisterbild prüfen kannst.",
    "oled-black-level": "Läuft durch fast schwarze Töne knapp über echtem Schwarz, nützlich bei OLED-Panels, um ungleichmäßige Schwarzwerte oder schwaches Glühen zu erkennen.",
    "oled-gray": "Läuft durch dunkle bis mittlere Grautöne, einen Bereich, in dem OLED-Panels manchmal Banding oder leichte Farbtönung zeigen.",
    "screen-orientation": "Liest die aktuelle Ausrichtung deines Geräts (Hoch- oder Querformat) mit der Screen-Orientation-API des Browsers und zeigt sie live an, während du drehst.",
    "auto-rotate": "Drehe dein physisches Gerät und beobachte, ob sich die gemeldete Ausrichtung automatisch aktualisiert — so bestätigst du, dass die Auto-Rotation deines Geräts funktioniert."
  },
  "categories": {
    "Pixel & Display": "Pixel & Display",
    "Color": "Farbe",
    "Brightness & Uniformity": "Helligkeit & Gleichmäßigkeit",
    "Touch": "Touch",
    "Motion & Refresh": "Bewegung & Bildrate",
    "Image Quality": "Bildqualität",
    "OLED & Panel Health": "OLED- & Panel-Zustand",
    "Orientation": "Ausrichtung"
  },
  "groups": {
    "pixel-display": {
      "label": "Pixel- & Display-Test",
      "desc": "Mehrfarbiger Vollbild-Scan für tote, hängende und Subpixel"
    },
    "solid-color": {
      "label": "Vollfarbentest",
      "desc": "Volle Weiß-, Schwarz- und RGB-Bildschirme zum Finden von Pixelfehlern"
    },
    "gradient": {
      "label": "Verlaufs-Test",
      "desc": "Weiche Farbverläufe, Banding, Kontrast & Gamma"
    },
    "brightness-uniformity": {
      "label": "Helligkeit & Gleichmäßigkeit",
      "desc": "Backlight-Bleeding, Clouding & Panel-Gleichmäßigkeit"
    },
    "pattern": {
      "label": "Muster-Test",
      "desc": "Schachbrett-, Moiré- und Feinlinien-Schärfemuster"
    },
    "touch": {
      "label": "Touch-Test",
      "desc": "Touch-Präzision, Multi-Touch & tote Zonen"
    },
    "motion-refresh": {
      "label": "Bewegung & Bildrate",
      "desc": "Bildwiederholrate, Ghosting & Reaktionszeit"
    },
    "image-quality": {
      "label": "Bildqualität",
      "desc": "Blickwinkel- und native Auflösungs-Schärfeprüfungen"
    },
    "oled-burnin": {
      "label": "OLED & Burn-in",
      "desc": "OLED-Burn-in, Bildretention & Pixelalterung"
    },
    "orientation": {
      "label": "Ausrichtung",
      "desc": "Bildschirmrotation & Auto-Rotate-Erkennung"
    },
    "text-clarity": {
      "label": "Textklarheit",
      "desc": "Textschärfe- und Subpixel-Rendering-Prüfung"
    }
  },
  "badges": {
    "Essential": "Wichtig",
    "Recommended": "Empfohlen"
  },
  "count": {
    "one": "Test ausgewählt",
    "many": "Tests ausgewählt"
  },
  "progress": {
    "word": "Test",
    "of": "von"
  },
  "status": {
    "Completed": "Abgeschlossen",
    "Passed": "Bestanden",
    "Problems": "Probleme",
    "Skipped": "Übersprungen",
    "Problem found": "Problem gefunden"
  }
};
  var BY_EN_NAME = {};
  Object.keys(I18N.testNameEN).forEach(function (id) { BY_EN_NAME[I18N.testNameEN[id]] = id; });
  var BY_EN_DESC = {};
  Object.keys(I18N.testDescEN).forEach(function (id) { BY_EN_DESC[I18N.testDescEN[id]] = id; });

  function relabel() {
    var app = document.getElementById("screen-test-app");
    if (!app) return;
    var i, els, el, t;
    // Category cards (quick-start screen)
    els = app.querySelectorAll("#category-grid .category-card");
    for (i = 0; i < els.length; i++) {
      var g = I18N.groups[els[i].getAttribute("data-group")];
      if (!g) continue;
      var title = els[i].querySelector(".category-title");
      if (title) {
        for (var n = 0; n < title.childNodes.length; n++) {
          if (title.childNodes[n].nodeType === 3) { title.childNodes[n].nodeValue = g.label + " "; break; }
        }
      }
      var desc = els[i].querySelector(".category-desc");
      if (desc) desc.textContent = g.desc;
      var badge = els[i].querySelector(".category-badge");
      if (badge) { t = I18N.badges[badge.textContent.trim()]; if (t) badge.textContent = t; }
    }
    // Picker: category headings + test rows
    els = app.querySelectorAll("#categories-container .category > .category-title");
    for (i = 0; i < els.length; i++) {
      for (var m = 0; m < els[i].childNodes.length; m++) {
        var node = els[i].childNodes[m];
        if (node.nodeType === 3) { t = I18N.categories[node.nodeValue.trim()]; if (t) node.nodeValue = t; }
      }
    }
    els = app.querySelectorAll("#categories-container .test-row");
    for (i = 0; i < els.length; i++) {
      var name = els[i].querySelector(".test-name");
      if (name) { t = I18N.testName[els[i].getAttribute("data-id")]; if (t) name.textContent = t; }
    }
    // "N tests selected" pill
    var pill = document.getElementById("count-pill");
    if (pill) {
      var b = pill.querySelector("b");
      if (b) {
        var n = parseInt(b.textContent, 10);
        if (!isNaN(n)) pill.innerHTML = "<b>" + n + "</b> " + (n === 1 ? I18N.count.one : I18N.count.many);
      }
    }
    // Runner progress chip: "Test N of M" + test name
    var chip = document.getElementById("progress-chip");
    if (chip) {
      var mm = /^Test (\d+) of (\d+)$/.exec((chip.firstChild && chip.firstChild.nodeValue || "").trim());
      if (mm && chip.firstChild) chip.firstChild.nodeValue = I18N.progress.word + " " + mm[1] + " " + I18N.progress.of + " " + mm[2];
      var tt = chip.querySelector(".test-title");
      if (tt) { var id = BY_EN_NAME[tt.textContent.trim()]; if (id) tt.textContent = I18N.testName[id]; }
    }
    // Results summary labels
    els = app.querySelectorAll("#results-summary .lbl");
    for (i = 0; i < els.length; i++) { t = I18N.status[els[i].textContent.trim()]; if (t) els[i].textContent = t; }
    // Results rows: test name + status
    els = app.querySelectorAll("#results-list .result-row");
    for (i = 0; i < els.length; i++) {
      var rn = els[i].querySelector(".result-name");
      if (rn) { var rid = BY_EN_NAME[rn.textContent.trim()]; if (rid) rn.textContent = I18N.testName[rid]; }
      var rs = els[i].querySelector(".result-status");
      if (rs) { t = I18N.status[rs.textContent.trim()]; if (t) rs.textContent = t; }
    }
    // Info modal: category / name / description
    var mc = document.getElementById("info-modal-cat");
    if (mc) { t = I18N.categories[mc.textContent.trim()]; if (t) mc.textContent = t; }
    var mt = document.getElementById("info-modal-title");
    if (mt) { var mid = BY_EN_NAME[mt.textContent.trim()]; if (mid) mt.textContent = I18N.testName[mid]; }
    var md = document.getElementById("info-modal-desc");
    if (md) { var did = BY_EN_DESC[md.textContent.trim()]; if (did) md.textContent = I18N.testDesc[did]; }
  }

  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; relabel(); }, 0);
  }
  document.addEventListener("DOMContentLoaded", function () {
    relabel();
    var app = document.getElementById("screen-test-app");
    if (app && window.MutationObserver) {
      new MutationObserver(schedule).observe(app,
        { childList: true, subtree: true, characterData: true });
    }
  });
})();
