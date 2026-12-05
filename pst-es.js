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
    "test-pattern": "Patrón de prueba",
    "dead-pixel": "Prueba de píxeles muertos",
    "stuck-pixel": "Prueba de píxeles atascados",
    "sub-pixel": "Prueba de subpíxeles",
    "pixel-grid": "Rejilla de píxeles",
    "black-screen": "Pantalla negra",
    "red-screen": "Pantalla roja",
    "green-screen": "Pantalla verde",
    "blue-screen": "Pantalla azul",
    "gray-screen": "Pantalla gris",
    "color-test": "Prueba de color",
    "color-distances": "Distancias de color",
    "color-accuracy": "Precisión de color",
    "gradients": "Degradados",
    "gradient-banding": "Bandas de degradado",
    "contrast-test": "Prueba de contraste",
    "gamma-test": "Prueba de gamma",
    "color-saturation": "Prueba de saturación de color",
    "brightness-test": "Prueba de brillo",
    "brightness-uniformity": "Uniformidad de brillo",
    "screen-uniformity": "Uniformidad de pantalla",
    "gray-uniformity": "Uniformidad de gris",
    "backlight-bleed": "Prueba de fuga de luz trasera",
    "light-leakage": "Prueba de fuga de luz",
    "clouding-test": "Prueba de nubosidad",
    "touch-coverage": "Prueba de cobertura táctil",
    "touch-test": "Prueba táctil",
    "multi-touch": "Prueba multitáctil",
    "touch-accuracy": "Prueba de precisión táctil",
    "touch-sensitivity": "Prueba de sensibilidad táctil",
    "touch-grid": "Prueba de rejilla táctil",
    "touch-line": "Prueba de línea táctil",
    "edge-touch": "Prueba de bordes táctiles",
    "corner-touch": "Prueba de esquinas táctiles",
    "dead-touch-zone": "Prueba de zonas táctiles muertas",
    "ghost-touch": "Prueba de toques fantasma",
    "touch-latency": "Prueba de latencia táctil",
    "refresh-rate": "Prueba de frecuencia de actualización",
    "motion-test": "Prueba de movimiento",
    "ghosting-test": "Prueba de ghosting",
    "motion-blur": "Prueba de desenfoque de movimiento",
    "frame-skipping": "Prueba de salto de fotogramas",
    "response-time": "Prueba de tiempo de respuesta",
    "sharpness-test": "Prueba de nitidez",
    "resolution-test": "Prueba de resolución",
    "viewing-angle": "Prueba de ángulo de visión",
    "moire-test": "Prueba de patrón muaré",
    "checkerboard-test": "Prueba de tablero de ajedrez",
    "fine-lines-test": "Prueba de líneas finas",
    "text-sharpness": "Prueba de nitidez de texto",
    "burn-in": "Prueba de quemado",
    "image-retention": "Prueba de retención de imagen",
    "oled-black-level": "Prueba de nivel de negro OLED",
    "oled-gray": "Prueba de gris OLED",
    "screen-orientation": "Prueba de orientación de pantalla",
    "auto-rotate": "Prueba de rotación automática"
  },
  "testDesc": {
    "test-pattern": "Recorre barras de color, pasos de gris y una rejilla de píxeles en una sola pasada: un primer vistazo rápido a tu panel antes de hacer pruebas individuales.",
    "dead-pixel": "Muestra colores sólidos de borde a borde para que puedas buscar píxeles que se quedan en negro o no muestran ningún color: señal de un píxel muerto.",
    "stuck-pixel": "Muestra los mismos colores puros que la prueba de píxeles muertos. Busca un píxel que se quede encendido en un color (a menudo rojo, verde o azul) pase lo que pase en pantalla: eso es un píxel atascado, no uno muerto.",
    "sub-pixel": "Amplía finas rayas repetidas de color rojo, verde y azul para que puedas inspeccionar subpíxeles individuales en busca de decoloración o daños.",
    "pixel-grid": "Muestra una rejilla de un píxel de alto contraste en toda la pantalla, útil para detectar problemas de alineación, escala o uniformidad del panel.",
    "black-screen": "Llena la pantalla de negro puro (#000000): la forma clásica de comprobar la fuga de luz trasera, la salida de luz y los subpíxeles atascados.",
    "red-screen": "Llena la pantalla de rojo puro (#FF0000) para ayudar a revelar píxeles muertos o atascados y problemas del subpíxel rojo.",
    "green-screen": "Llena la pantalla de verde puro (#00FF00), el color al que el ojo humano es más sensible, con lo que los defectos de píxeles se ven más fácilmente.",
    "blue-screen": "Llena la pantalla de azul puro (#0000FF) para ayudar a revelar píxeles muertos o atascados y problemas del subpíxel azul.",
    "gray-screen": "Recorre varios niveles de gris plano. El gris hace que el tinte desigual, los píxeles sucios y las manchas del panel sean mucho más visibles que el blanco o el negro por sí solos.",
    "color-test": "Muestra una cuadrícula completa de tonos saturados de todo el espectro para que puedas comprobar dominantes de color, píxeles muertos de un color concreto o un tinte general del panel.",
    "color-distances": "Coloca colores muy parecidos y con diferencias sutiles uno junto al otro. Si las muestras vecinas se ven idénticas, es posible que tu pantalla tenga problemas con la separación fina de colores.",
    "color-accuracy": "Muestra colores de referencia conocidos — tono de piel, azul cielo, verde hierba, blanco cálido — para que puedas juzgar si los colores se ven naturales o desviados.",
    "gradients": "Muestra degradados suaves de negro a blanco y de rojo, verde y azul. Toca para cambiar. Busca transiciones suaves en lugar de pasos visibles o cambios de color.",
    "gradient-banding": "Un degradado de grises lento y amplio diseñado para mostrar el banding: rayas visibles donde debería haber una transición suave, a menudo por una profundidad de color limitada o un mal escalado.",
    "contrast-test": "Muestra bloques contiguos en blanco y negro de distintos tamaños para que puedas juzgar con qué nitidez separa tu pantalla los tonos más oscuros y los más brillantes.",
    "gamma-test": "Muestra zonas rayadas junto a zonas de referencia de gris plano con valores de gamma habituales. La zona en la que las rayas se funden visualmente con el gris plano a una distancia normal indica el gamma de tu pantalla.",
    "color-saturation": "Muestra los mismos tonos con niveles crecientes de saturación, de apagado a totalmente saturado, para ayudarte a juzgar la viveza del color y cualquier recorte con saturación alta.",
    "brightness-test": "Muestra una fila de pasos de gris desde casi negro hasta casi blanco para que compruebes que cada nivel de brillo se distingue de sus vecinos.",
    "brightness-uniformity": "Llena la pantalla de blanco plano y superpone una rejilla tenue para que puedas comparar el brillo en esquinas, bordes y centro y detectar una retroiluminación desigual.",
    "screen-uniformity": "Recorre rellenos de gris, blanco y negro a pantalla completa para ayudarte a detectar zonas irregulares o con parches en todo el panel.",
    "gray-uniformity": "Un relleno plano de gris medio: el tono que revela con más facilidad tintes, manchas o desigualdades del panel que el blanco o el negro puros pueden ocultar.",
    "backlight-bleed": "Llena la pantalla de negro puro. En una habitación oscura, busca zonas brillantes cerca de los bordes o las esquinas: señal de fuga de luz trasera en paneles LCD.",
    "light-leakage": "Similar a la prueba de fuga de luz trasera: una pantalla totalmente negra para inspeccionar la luz que se escapa alrededor del marco o los bordes del panel en una habitación oscura.",
    "clouding-test": "Muestra rellenos de gris oscuro en una habitación con poca luz, ayudando a revelar la «nubosidad»: zonas suaves y desiguales en forma de nube de luz trasera que se filtra en escenas oscuras.",
    "touch-coverage": "Desliza el dedo sin parar por toda la rejilla: cada celda por la que pasa se vuelve verde. Cualquier celda que quede oscura tras un recorrido completo puede ser una zona táctil muerta. Toca Restablecer para intentarlo de nuevo.",
    "touch-test": "Toca cualquier punto de la pantalla. Cada toque deja una marca para que puedas confirmar que la capa táctil registra la entrada en toda la superficie.",
    "multi-touch": "Coloca varios dedos en la pantalla a la vez. Cada punto táctil detectado lleva una etiqueta (Dedo 1, Dedo 2…) para que puedas verificar el seguimiento multitáctil simultáneo.",
    "touch-accuracy": "Toca el centro de cada objetivo con la mayor precisión posible. Un desplazamiento constante entre donde tocas y donde se registra sugiere un problema de calibración táctil.",
    "touch-sensitivity": "Prueba toques suaves y firmes en toda la pantalla. Anota las zonas que necesiten más presión para registrarse: los navegadores no pueden medir la presión directamente, así que esto es una comparación manual.",
    "touch-grid": "Toca cada celda de la rejilla para encontrar zonas táctiles que no respondan. Las celdas probadas se vuelven verdes, y se muestran las coordenadas y el tiempo de respuesta de cada toque.",
    "touch-line": "Arrastra el dedo sin parar por toda la pantalla. Los huecos o saltos en la línea dibujada pueden revelar zonas donde el seguimiento táctil falla.",
    "edge-touch": "Toca las zonas finas que recorren cada borde de la pantalla: los bordes son el lugar más habitual donde los digitalizadores táctiles pierden precisión.",
    "corner-touch": "Toca cada una de las cuatro zonas de las esquinas. Las esquinas son especialmente propensas a una menor sensibilidad táctil o a zonas muertas en algunos dispositivos.",
    "dead-touch-zone": "Una rejilla táctil más fina que cubre toda la pantalla. Cualquier celda que siga sin probarse después de intentar tocarla puede ser una zona táctil muerta.",
    "ghost-touch": "Deja el dispositivo apoyado y no toques la pantalla. Esto observa si se registran eventos táctiles por sí solos: una posible señal de toques fantasma. Un navegador solo puede observar y registrar esto; no puede diagnosticar la causa del hardware.",
    "touch-latency": "Toca el objetivo varias veces. Esto mide el tiempo entre tu evento de toque y el siguiente fotograma renderizado: una cifra aproximada a nivel de navegador, no una medición de latencia del hardware.",
    "refresh-rate": "Ejecuta una animación fluida y mide los fotogramas renderizados por segundo con la temporización propia del navegador. Es una estimación aproximada por software, no una lectura exacta de Hz del hardware.",
    "motion-test": "Mueve un objeto de alto contraste con suavidad por la pantalla para que puedas juzgar visualmente la fluidez del movimiento en tu pantalla.",
    "ghosting-test": "Mueve una forma de bordes nítidos rápidamente por un fondo de contraste. Una sombra que va detrás puede indicar ghosting por la respuesta de los píxeles.",
    "motion-blur": "Un patrón de movimiento rápido similar al de la prueba de ghosting, centrado en juzgar el desenfoque general durante el movimiento en lugar de un solo borde que se arrastra.",
    "frame-skipping": "Muestra un patrón en movimiento con un contador de fotogramas por segundo medido en vivo, para que los tirones o los fotogramas perdidos sean visibles y queden cuantificados de forma aproximada.",
    "response-time": "Alterna un borde rápido en blanco y negro para que puedas inspeccionar visualmente si hay manchas o estelas asociadas a un tiempo de respuesta lento de los píxeles.",
    "sharpness-test": "Muestra un patrón radial en forma de estrella de líneas finas que convergen en el centro: una forma clásica de juzgar la nitidez y detectar el desenfoque por escalado.",
    "resolution-test": "Muestra un damero fino de 1 píxel junto con la resolución de pantalla y la proporción de píxeles que indica tu navegador, para ayudarte a confirmar que tu pantalla funciona en su resolución nativa.",
    "viewing-angle": "Muestra bandas de color de alto contraste. Mira la pantalla desde distintos ángulos — izquierda, derecha, arriba y abajo — y anota dónde cambian los colores o se apagan.",
    "moire-test": "Muestra líneas diagonales finas y repetidas, que pueden revelar patrones de muaré por escalado o desajustes del paso del panel.",
    "checkerboard-test": "Un tablero de ajedrez alterno en blanco y negro, útil para detectar artefactos de escalado, píxeles desiguales o halos de enfoque.",
    "fine-lines-test": "Muestra conjuntos de líneas de 1, 2 y 3 píxeles en ambas orientaciones para que puedas juzgar con qué nitidez reproduce tu pantalla los detalles finos.",
    "text-sharpness": "Muestra texto de ejemplo en varios tamaños para que puedas comprobar si hay borrosidad, franjas o un mal renderizado de texto por subpíxel.",
    "burn-in": "Recorre colores sólidos y patrones que pueden ayudar a revelar retención persistente de imagen o quemado, especialmente en paneles OLED.",
    "image-retention": "Muestra un patrón estático de alto contraste brevemente y luego cambia a gris plano y blanco para que puedas inspeccionar visualmente si queda una imagen fantasma.",
    "oled-black-level": "Recorre tonos casi negros justo por encima del negro verdadero, útil en paneles OLED para detectar niveles de negro desiguales o un brillo tenue.",
    "oled-gray": "Recorre tonos de gris de oscuro a medio, un rango en el que los paneles OLED a veces pueden mostrar bandas o un ligero tinte de color.",
    "screen-orientation": "Lee la orientación actual de tu dispositivo (vertical u horizontal) con la API de orientación de pantalla del navegador y la muestra en vivo mientras giras.",
    "auto-rotate": "Gira tu dispositivo físico y observa si la orientación indicada se actualiza automáticamente: así confirmas que la rotación automática de tu dispositivo funciona."
  },
  "categories": {
    "Pixel & Display": "Píxeles y pantalla",
    "Color": "Color",
    "Brightness & Uniformity": "Brillo y uniformidad",
    "Touch": "Táctil",
    "Motion & Refresh": "Movimiento y frecuencia",
    "Image Quality": "Calidad de imagen",
    "OLED & Panel Health": "Salud de OLED y panel",
    "Orientation": "Orientación"
  },
  "groups": {
    "pixel-display": {
      "label": "Prueba de píxeles y pantalla",
      "desc": "Escaneo a pantalla completa en varios colores para píxeles muertos, atascados y subpíxeles"
    },
    "solid-color": {
      "label": "Prueba de color sólido",
      "desc": "Pantallas completas en blanco, negro y RGB para detectar defectos de píxeles"
    },
    "gradient": {
      "label": "Prueba de degradado",
      "desc": "Transiciones de color suaves, banding, contraste y gamma"
    },
    "brightness-uniformity": {
      "label": "Brillo y uniformidad",
      "desc": "Fuga de luz trasera, nubosidad y uniformidad del panel"
    },
    "pattern": {
      "label": "Prueba de patrones",
      "desc": "Patrones de tablero de ajedrez, muaré y líneas finas"
    },
    "touch": {
      "label": "Prueba táctil",
      "desc": "Precisión táctil, multitáctil y zonas muertas"
    },
    "motion-refresh": {
      "label": "Movimiento y frecuencia",
      "desc": "Frecuencia de actualización, ghosting y tiempo de respuesta"
    },
    "image-quality": {
      "label": "Calidad de imagen",
      "desc": "Ángulo de visión y nitidez en resolución nativa"
    },
    "oled-burnin": {
      "label": "OLED y quemado",
      "desc": "Quemado OLED, retención de imagen y envejecimiento de píxeles"
    },
    "orientation": {
      "label": "Orientación",
      "desc": "Rotación de pantalla y detección de rotación automática"
    },
    "text-clarity": {
      "label": "Claridad de texto",
      "desc": "Nitidez de texto y renderizado por subpíxel"
    }
  },
  "badges": {
    "Essential": "Esencial",
    "Recommended": "Recomendado"
  },
  "count": {
    "one": "prueba seleccionada",
    "many": "pruebas seleccionadas"
  },
  "progress": {
    "word": "Prueba",
    "of": "de"
  },
  "status": {
    "Completed": "Completadas",
    "Passed": "Correcta",
    "Problems": "Problemas",
    "Skipped": "Omitida",
    "Problem found": "Problema detectado"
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
