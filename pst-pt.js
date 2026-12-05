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
    "test-pattern": "Padrão de teste",
    "dead-pixel": "Teste de píxeis mortos",
    "stuck-pixel": "Teste de píxeis presos",
    "sub-pixel": "Teste de subpíxeis",
    "pixel-grid": "Grelha de píxeis",
    "black-screen": "Ecrã preto",
    "red-screen": "Ecrã vermelho",
    "green-screen": "Ecrã verde",
    "blue-screen": "Ecrã azul",
    "gray-screen": "Ecrã cinzento",
    "color-test": "Teste de cor",
    "color-distances": "Distâncias de cor",
    "color-accuracy": "Precisão de cor",
    "gradients": "Degradês",
    "gradient-banding": "Bandas de degradê",
    "contrast-test": "Teste de contraste",
    "gamma-test": "Teste de gama",
    "color-saturation": "Teste de saturação de cor",
    "brightness-test": "Teste de brilho",
    "brightness-uniformity": "Uniformidade de brilho",
    "screen-uniformity": "Uniformidade de ecrã",
    "gray-uniformity": "Uniformidade de cinzento",
    "backlight-bleed": "Teste de fuga de luz de fundo",
    "light-leakage": "Teste de fuga de luz",
    "clouding-test": "Teste de manchas",
    "touch-coverage": "Teste de cobertura de toque",
    "touch-test": "Teste de toque",
    "multi-touch": "Teste multitoque",
    "touch-accuracy": "Teste de precisão de toque",
    "touch-sensitivity": "Teste de sensibilidade de toque",
    "touch-grid": "Teste de grelha de toque",
    "touch-line": "Teste de linha de toque",
    "edge-touch": "Teste de toque nas bordas",
    "corner-touch": "Teste de toque nos cantos",
    "dead-touch-zone": "Teste de zonas mortas de toque",
    "ghost-touch": "Teste de toques fantasma",
    "touch-latency": "Teste de latência de toque",
    "refresh-rate": "Teste de taxa de atualização",
    "motion-test": "Teste de movimento",
    "ghosting-test": "Teste de ghosting",
    "motion-blur": "Teste de desfoque de movimento",
    "frame-skipping": "Teste de salto de fotogramas",
    "response-time": "Teste de tempo de resposta",
    "sharpness-test": "Teste de nitidez",
    "resolution-test": "Teste de resolução",
    "viewing-angle": "Teste de ângulo de visão",
    "moire-test": "Teste de padrão moiré",
    "checkerboard-test": "Teste de xadrez",
    "fine-lines-test": "Teste de linhas finas",
    "text-sharpness": "Teste de nitidez de texto",
    "burn-in": "Teste de burn-in",
    "image-retention": "Teste de retenção de imagem",
    "oled-black-level": "Teste de nível de preto OLED",
    "oled-gray": "Teste de cinzento OLED",
    "screen-orientation": "Teste de orientação de ecrã",
    "auto-rotate": "Teste de rotação automática"
  },
  "testDesc": {
    "test-pattern": "Percorre barras de cor, passos de cinzento e uma grelha de píxeis numa só passagem — uma primeira vista rápida ao seu painel antes de correr testes individuais.",
    "dead-pixel": "Enche o ecrã com cores sólidas de ponta a ponta para que possa procurar píxeis que ficam pretos ou não mostram cor nenhuma — sinal de um píxel morto.",
    "stuck-pixel": "Mostra as mesmas cores puras do teste de píxeis mortos. Procure um píxel que fica aceso numa cor (muitas vezes vermelho, verde ou azul) aconteça o que acontecer no ecrã — isso é um píxel preso, não um morto.",
    "sub-pixel": "Amplia riscas finas e repetidas de vermelho, verde e azul para que possa inspecionar subpíxeis individuais à procura de descoloração ou danos.",
    "pixel-grid": "Mostra uma grelha de um píxel de alto contraste em todo o ecrã, útil para detetar problemas de alinhamento, escala ou uniformidade do painel.",
    "black-screen": "Enche o ecrã com preto puro (#000000) — a forma clássica de verificar fuga de luz de fundo, saída de luz e subpíxeis presos.",
    "red-screen": "Enche o ecrã com vermelho puro (#FF0000) para ajudar a revelar píxeis mortos ou presos e problemas do subpíxel vermelho.",
    "green-screen": "Enche o ecrã com verde puro (#00FF00) — a cor a que o olho humano é mais sensível, tornando os defeitos de píxeis mais fáceis de ver.",
    "blue-screen": "Enche o ecrã com azul puro (#0000FF) para ajudar a revelar píxeis mortos ou presos e problemas do subpíxel azul.",
    "gray-screen": "Percorre vários níveis de cinzento plano. O cinzento torna o tom desigual, os píxeis sujos e as manchas do painel muito mais visíveis do que o branco ou o preto sozinhos.",
    "color-test": "Mostra uma grelha completa de tons saturados de todo o espetro para que possa verificar dominantes de cor, píxeis mortos de uma cor específica ou um tom geral do painel.",
    "color-distances": "Coloca cores subtis e próximas umas das outras. Se as amostras vizinhas parecerem idênticas, o seu ecrã pode ter dificuldade com a separação fina de cores.",
    "color-accuracy": "Mostra cores de referência familiares — tom de pele, azul do céu, verde da relva, branco quente — para que possa julgar se as cores parecem naturais ou desviadas.",
    "gradients": "Mostra degradês suaves de preto para branco e de vermelho, verde e azul. Toque para alternar. Procure transições suaves em vez de passos visíveis ou mudanças de cor.",
    "gradient-banding": "Um degradê de cinzento lento e largo concebido para expor banding — riscas visíveis onde deveria haver uma transição suave, muitas vezes causadas por profundidade de cor limitada ou mau escalonamento.",
    "contrast-test": "Mostra blocos adjacentes a preto e branco de tamanhos diferentes para que possa julgar com que nitidez o seu ecrã separa os tons mais escuros dos mais claros.",
    "gamma-test": "Mostra zonas riscadas junto a zonas planas de cinzento de referência com valores de gama comuns. A zona onde as riscas se fundem visualmente com o cinzento plano a uma distância normal indica o gama do seu ecrã.",
    "color-saturation": "Mostra os mesmos tons com níveis crescentes de saturação, do desbotado ao totalmente saturado, para ajudar a julgar a vivacidade da cor e qualquer corte com saturação alta.",
    "brightness-test": "Mostra uma fila de passos de cinzento do quase preto ao quase branco para que possa verificar se cada nível de brilho se distingue dos vizinhos.",
    "brightness-uniformity": "Enche o ecrã com branco plano e sobrepõe uma grelha ténue para que possa comparar o brilho nos cantos, bordas e centro e detetar retroiluminação desigual.",
    "screen-uniformity": "Percorre preenchimentos de cinzento, branco e preto em ecrã inteiro para ajudar a detetar zonas irregulares ou com manchas em todo o painel.",
    "gray-uniformity": "Um preenchimento plano de cinzento médio — o tom que revela mais facilmente tons, manchas ou desigualdade do painel que o branco ou o preto puros podem esconder.",
    "backlight-bleed": "Enche o ecrã com preto puro. Num quarto escuro, procure manchas brilhantes perto das bordas ou cantos — sinal de fuga de luz de fundo em painéis LCD.",
    "light-leakage": "Semelhante ao teste de fuga de luz de fundo — um ecrã todo preto para inspecionar a luz que escapa à volta da moldura ou das bordas do painel num quarto escuro.",
    "clouding-test": "Mostra preenchimentos de cinzento escuro num quarto com pouca luz, ajudando a revelar «manchas» — zonas suaves e desiguais em forma de nuvem de luz de fundo que passa em cenas escuras.",
    "touch-coverage": "Deslize o dedo sem parar por toda a grelha — cada célula por onde passa fica verde. Qualquer célula que fique escura após uma passagem completa pode ser uma zona morta de toque. Toque em Repor para tentar novamente.",
    "touch-test": "Toque em qualquer ponto do ecrã. Cada toque deixa uma marca para que possa confirmar que a camada de toque regista a entrada em toda a superfície.",
    "multi-touch": "Coloque vários dedos no ecrã ao mesmo tempo. Cada ponto de toque detetado é identificado (Dedo 1, Dedo 2…) para que possa verificar o seguimento multitoque simultâneo.",
    "touch-accuracy": "Toque no centro de cada alvo com a maior precisão possível. Um desvio constante entre onde toca e onde é registado sugere um problema de calibração do toque.",
    "touch-sensitivity": "Experimente toques leves e firmes em todo o ecrã. Note as zonas que precisam de mais pressão para registar — os navegadores não conseguem medir a pressão diretamente, por isso isto é uma comparação manual.",
    "touch-grid": "Toque em cada célula da grelha para encontrar zonas de toque que não respondem. As células testadas ficam verdes, e as coordenadas e o tempo de resposta são mostrados para cada toque.",
    "touch-line": "Arraste o dedo sem parar por todo o ecrã. Lacunas ou saltos na linha desenhada podem revelar zonas onde o seguimento do toque falha.",
    "edge-touch": "Toque nas zonas finas que correm ao longo de cada borda do ecrã — as bordas são o lugar mais comum onde os digitalizadores de toque perdem precisão.",
    "corner-touch": "Toque em cada uma das quatro zonas dos cantos. Os cantos são especialmente propensos a menor sensibilidade de toque ou zonas mortas em alguns aparelhos.",
    "dead-touch-zone": "Uma grelha de toque mais fina que cobre todo o ecrã. Qualquer célula que fique por testar depois de tentar tocar nela pode ser uma zona morta de toque.",
    "ghost-touch": "Poise o aparelho e não toque no ecrã. Isto observa se são registados eventos de toque por si sós — um possível sinal de toques fantasma. Um navegador só pode observar e registar isto; não pode diagnosticar a causa do hardware.",
    "touch-latency": "Toque no alvo repetidamente. Isto mede o tempo entre o seu evento de toque e o fotograma seguinte — um valor aproximado ao nível do navegador, não uma medição de latência do hardware.",
    "refresh-rate": "Executa uma animação suave e mede os fotogramas por segundo com a temporização do próprio navegador. É uma estimativa aproximada por software, não uma leitura exata de Hz do hardware.",
    "motion-test": "Move um objeto de alto contraste suavemente pelo ecrã para que possa julgar visualmente a fluidez do movimento no seu ecrã.",
    "ghosting-test": "Move uma forma de bordas nítidas rapidamente por um fundo de contraste. Uma sombra atrás pode indicar ghosting por resposta dos píxeis.",
    "motion-blur": "Padrão de movimento rápido semelhante ao do teste de ghosting, focado em julgar o desfoque geral durante o movimento em vez de uma única borda que se arrasta.",
    "frame-skipping": "Mostra um padrão em movimento com um contador de fotogramas por segundo medido em direto, para que soluços ou fotogramas perdidos sejam visíveis e aproximadamente quantificados.",
    "response-time": "Alterna uma borda rápida a preto e branco para que possa inspecionar visualmente manchas ou rastos associados a um tempo de resposta lento dos píxeis.",
    "sharpness-test": "Mostra um padrão radial em forma de estrela de linhas finas que convergem no centro — uma forma clássica de julgar a nitidez e detetar desfoque por escalonamento.",
    "resolution-test": "Mostra um xadrez fino de 1 píxel junto com a resolução do ecrã e o rácio de píxeis indicado pelo seu navegador, para ajudar a confirmar que o seu ecrã está na resolução nativa.",
    "viewing-angle": "Mostra faixas de cor de alto contraste. Veja o ecrã de diferentes ângulos — esquerda, direita, acima e abaixo — e note onde as cores mudam ou desvanecem.",
    "moire-test": "Mostra linhas diagonais finas e repetidas, que podem revelar padrões de moiré causados por escalonamento ou desajustes do passo do painel.",
    "checkerboard-test": "Um xadrez alternado a preto e branco, útil para detetar artefactos de escalonamento, píxeis desiguais ou halos de nitidez.",
    "fine-lines-test": "Mostra conjuntos de linhas de 1, 2 e 3 píxeis em ambas as orientações para que possa julgar a nitidez com que o seu ecrã reproduz detalhes finos.",
    "text-sharpness": "Mostra texto de exemplo em vários tamanhos para que possa verificar desfoque, franjas ou má renderização de texto por subpíxel.",
    "burn-in": "Percorre cores sólidas e padrões que podem ajudar a revelar retenção persistente de imagem ou burn-in, especialmente em painéis OLED.",
    "image-retention": "Mostra um padrão estático de alto contraste por breves instantes e depois muda para cinzento plano e branco para que possa inspecionar visualmente uma imagem fantasma que fique.",
    "oled-black-level": "Percorre tons quase pretos logo acima do preto verdadeiro, útil em painéis OLED para detetar níveis de preto desiguais ou brilho ténue.",
    "oled-gray": "Percorre tons de cinzento de escuro a médio, um intervalo em que os painéis OLED por vezes mostram banding ou um ligeiro tom de cor.",
    "screen-orientation": "Lê a orientação atual do seu aparelho (vertical ou horizontal) com a API de Orientação de Ecrã do navegador e mostra-a em direto enquanto roda.",
    "auto-rotate": "Rode o seu aparelho físico e veja se a orientação indicada se atualiza automaticamente — confirmando que a rotação automática do seu aparelho funciona."
  },
  "categories": {
    "Pixel & Display": "Píxeis e ecrã",
    "Color": "Cor",
    "Brightness & Uniformity": "Brilho e uniformidade",
    "Touch": "Toque",
    "Motion & Refresh": "Movimento e atualização",
    "Image Quality": "Qualidade de imagem",
    "OLED & Panel Health": "Saúde do OLED e do painel",
    "Orientation": "Orientação"
  },
  "groups": {
    "pixel-display": {
      "label": "Teste de píxeis e ecrã",
      "desc": "Varrimento em ecrã inteiro com várias cores para píxeis mortos, presos e subpíxeis"
    },
    "solid-color": {
      "label": "Teste de cor sólida",
      "desc": "Ecrãs inteiros a branco, preto e RGB para apanhar defeitos de píxeis"
    },
    "gradient": {
      "label": "Teste de degradê",
      "desc": "Transições de cor suaves, banding, contraste e gama"
    },
    "brightness-uniformity": {
      "label": "Brilho e uniformidade",
      "desc": "Fuga de luz de fundo, manchas e uniformidade do painel"
    },
    "pattern": {
      "label": "Teste de padrões",
      "desc": "Padrões de xadrez, moiré e linhas finas"
    },
    "touch": {
      "label": "Teste de toque",
      "desc": "Precisão de toque, multitoque e zonas mortas"
    },
    "motion-refresh": {
      "label": "Movimento e atualização",
      "desc": "Taxa de atualização, ghosting e tempo de resposta"
    },
    "image-quality": {
      "label": "Qualidade de imagem",
      "desc": "Ângulo de visão e nitidez na resolução nativa"
    },
    "oled-burnin": {
      "label": "OLED e burn-in",
      "desc": "Burn-in OLED, retenção de imagem e envelhecimento de píxeis"
    },
    "orientation": {
      "label": "Orientação",
      "desc": "Rotação de ecrã e deteção de rotação automática"
    },
    "text-clarity": {
      "label": "Clareza de texto",
      "desc": "Nitidez de texto e renderização por subpíxel"
    }
  },
  "badges": {
    "Essential": "Essencial",
    "Recommended": "Recomendado"
  },
  "count": {
    "one": "teste selecionado",
    "many": "testes selecionados"
  },
  "progress": {
    "word": "Teste",
    "of": "de"
  },
  "status": {
    "Completed": "Concluídos",
    "Passed": "Aprovado",
    "Problems": "Problemas",
    "Skipped": "Ignorado",
    "Problem found": "Problema encontrado"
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
