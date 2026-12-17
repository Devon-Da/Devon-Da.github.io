(() => {
    const plans = [
      { name: "Australia - jolin", cover: "jolin-cover.jpg", plan: "jolin.jpg", ratio: 1242 / 642 },
      { name: "Park Place, Malaysia", cover: "park-place-cover.jpg", plan: "park-place.png", ratio: 3720 / 2180 }
    ];
    const projects = [
      { name: "美式自然", cover: "6-cover.jpg", model: "6-model.jpg", render: "6-render.jpg" },
      { name: "粗野主义", cover: "5-cover.jpg", model: "5-model.jpg", render: "5-render.jpg", credit: "SU模型截图为本人实际项目作品" },
      { name: "安藤忠雄自然主义", cover: "3-cover.jpg", model: "3-model.jpg", render: "3-render.jpg" },
      { name: "折衷主义", cover: "4-cover.jpg", model: "4-model.png", render: "4-render.png" },
      { name: "中古包豪斯", cover: "2-cover.jpg", model: "2-model.png", render: "2-render.jpg" },
      { name: "中世纪现代", cover: "1-cover.jpg", model: "1-model.jpg", render: "1-render.jpg" }
    ];
    const moods = [
      {
        name: "包豪斯", cover: "moods/bauhaus-cover.jpg", ratio: .75,
        sheets: [
          { name: "包豪斯", src: "moods/bauhaus.webp" },
          { name: "包豪斯材质情绪板", src: "moods/bauhaus-material.webp" }
        ]
      },
      {
        name: "诧寂", cover: "moods/wabi-sabi-cover.jpg", ratio: .75,
        sheets: [
          { name: "诧寂", src: "moods/wabi-sabi.webp" },
          { name: "诧寂材质情绪板", src: "moods/wabi-sabi-material.webp" }
        ]
      }
    ];
    const drawings = [{
      name: "滨江锦宸", cover: "binjiang/cover.png", ratio: 1.29,
      sheets: [
        { name: "原始平面图", src: "binjiang/01.webp" },
        { name: "墙体拆除平面图", src: "binjiang/02.webp" },
        { name: "墙体新建平面图", src: "binjiang/03.webp" },
        { name: "平面布置图", src: "binjiang/04.webp" },
        { name: "家具尺寸图", src: "binjiang/06.webp" },
        { name: "天花布置图", src: "binjiang/08.webp" },
        { name: "天花尺寸图", src: "binjiang/10.webp" },
        { name: "灯具定位图", src: "binjiang/12.webp" },
        { name: "灯具连线图（天花灯具回路）", src: "binjiang/13.webp" },
        { name: "灯具连线图（平面灯具回路）", src: "binjiang/14.webp" },
        { name: "插座点位图", src: "binjiang/15.webp" },
        { name: "给排水点位图", src: "binjiang/16.webp" },
        { name: "客厅电视墙立面图", src: "binjiang/17.webp" },
        { name: "客厅电视墙剖面图", src: "binjiang/18.webp" },
        { name: "客餐厅背景墙立面图", src: "binjiang/19.webp" },
        { name: "卧室床头立面图（一）", src: "binjiang/20.webp" },
        { name: "卧室床头立面图（二）", src: "binjiang/21.webp" },
        { name: "主卧及相邻卧室木作立面图", src: "binjiang/22.webp" }
      ]
    }];
    const shelf = document.querySelector(".shelf");
    function createDeck(selector, items) {
      const deck = shelf.querySelector(selector);
      const trigger = deck.querySelector(".trigger");
      const pair = items.length === 2;
      const kind = deck.querySelector(".caption").textContent;
      const cards = items.map((project, index) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "card";
        card.disabled = true;
        card.setAttribute("aria-haspopup", "dialog");
        const picture = document.createElement("img");
        picture.loading = "lazy";
        picture.decoding = "async";
        picture.src = "interior-images/" + project.cover;
        picture.alt = "";
        picture.draggable = false;
        const label = document.createElement("span");
        label.textContent = project.name;
        card.append(picture, label);
        deck.append(card);

        // Quadratic offsets form a shallow arc. Narrow screens use two smaller arcs.
        const slot = index - (items.length - 1) / 2;
        const column = index % 3 - 1;
        const depth = pair ? index * 2 : [0, 1, 1.6, 1.95, 2.15, 2.3][index];
        card.style.zIndex = items.length - index;
        const vars = {
          offset: items.length === 1 ? "0%" : (depth * 6.3 - 6) + "%", tilt: (depth * 1.7) + "deg",
          depth: 1 - depth * .054, delay: Math.abs(slot) * 35 + "ms",
          x: slot * (pair ? 142 : 114) + "%", y: pair ? "0%" : (slot * slot - 3) * 4 + "%",
          "wide-angle": slot * (pair ? 10 : 4) + "deg",
          "mobile-x": column * 121 + "%", "mobile-y": (column * column - .5) * 5 + "%",
          "mobile-angle": column * 6 + "deg", side: index < 3 ? -1 : 1
        };
        for (const [key, value] of Object.entries(vars)) card.style.setProperty("--" + key, value);
        card.addEventListener("click", () => openViewer(project, picture.src, kind));
        return card;
      });
      return { deck, trigger, cards };
    }
    const groups = [
      createDeck(".plans", plans), createDeck(".su-deck", projects),
      createDeck(".moods", moods), createDeck(".drawings", drawings)
    ];
    let active = null;
    let lastGroup = null;
    let blockedTrigger = null;

    function setActive(group) {
      if (active === group) return;
      active = group;
      if (group) lastGroup = group;
      for (const item of groups) {
        const expanded = item === active;
        item.deck.inert = !!active && !expanded;
        item.deck.classList.toggle("open", expanded);
        item.trigger.setAttribute("aria-expanded", String(expanded));
        item.cards.forEach(card => card.disabled = !expanded);
      }
    }

    function returnToStack() {
      setActive(null);
      lastGroup.trigger.focus({ preventScroll: true });
      blockedTrigger = groups.find(item => item.trigger.matches(":hover"))?.trigger;
    }
    // The shelf stays still while the decks move, including the gaps between cards.
    document.addEventListener("pointermove", event => {
      if (dialog.open || event.pointerType !== "mouse" || event.buttons || active) return;
      if (event.target === blockedTrigger) return;
      blockedTrigger = null;
      const group = groups.find(item => item.trigger === event.target);
      if (group) setActive(group);
    });
    for (const group of groups) {
      group.trigger.addEventListener("click", event => {
        setActive(group);
        if (event.detail === 0) group.cards[0].focus({ preventScroll: true });
      });
    }
    shelf.addEventListener("pointerleave", event => {
      if (event.pointerType === "mouse" && !dialog.open) setActive(null);
    });
    document.addEventListener("pointerdown", event => {
      if (!dialog.open && !event.target.closest(".card, .trigger")) setActive(null);
    });
    document.addEventListener("keydown", event => {
      if (dialog.open && album && !event.altKey && !event.metaKey && !event.ctrlKey &&
          (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
        event.preventDefault();
        turnSheet(event.key === "ArrowLeft" ? -1 : 1);
        return;
      }
      if (event.key !== "Escape") return;
      if (dialog.open) closeViewer();
      else if (active) returnToStack();
    });
    const dialog = document.querySelector(".comparison");
    const viewer = document.querySelector(".viewer");
    const stage = document.querySelector(".stage");
    const divider = document.querySelector(".divider");
    const after = document.querySelector(".after");
    const [leftPane, rightPane] = stage.querySelectorAll(".pane");
    const zoomLevel = document.querySelector(".zoom-level");
    const close = document.querySelector(".close");
    const blend = document.querySelector(".blend-control");
    const modes = document.querySelectorAll("[data-set-mode]");
    const points = new Map();
    const pose = { scale: 1, x: 0, y: 0, split: 50 };
    const layout = { width: 1, height: 1, pane: 1, viewport: 1 };
    let imageRatio = .75;
    let mode = "slide";
    let gesture = null;
    let nativeFullscreen = false;
    let paintId = 0;
    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

    function paint() {
      paintId = 0;
      const width = layout.width * pose.scale;
      const height = layout.height * pose.scale;
      const left = (layout.pane - width) / 2 + pose.x;
      const top = (layout.viewport - height) / 2 + pose.y;
      viewer.style.setProperty("--zoom", pose.scale);
      viewer.style.setProperty("--pan-x", pose.x + "px");
      viewer.style.setProperty("--pan-y", pose.y + "px");
      viewer.style.setProperty("--split", pose.split + "%");
      if (mode === "slide") {
        const low = Math.max(0, top);
        const high = Math.min(layout.viewport, top + height);
        divider.style.left = left + width * pose.split / 100 + "px";
        divider.style.top = low + "px";
        divider.style.height = Math.max(0, high - low) + "px";
        divider.hidden = high <= low;
        divider.setAttribute("aria-valuenow", Math.round(pose.split));
      }
      zoomLevel.value = Math.round(pose.scale * 100) + "%";
    }

    function schedulePaint() {
      if (!paintId) paintId = requestAnimationFrame(paint);
    }

    function measure() {
      if (!dialog.open || !leftPane.clientWidth || !stage.clientHeight) return;
      layout.pane = leftPane.clientWidth;
      layout.viewport = stage.clientHeight;
      const margin = album ? Math.min(82, layout.viewport * .13) : 140;
      const height = mode === "plan" ? Math.max(1, layout.viewport - margin) : layout.viewport;
      layout.width = Math.min(layout.pane, height * imageRatio);
      layout.height = layout.width / imageRatio;
      viewer.style.setProperty("--image-width", layout.width + "px");
      viewer.style.setProperty("--image-height", layout.height + "px");
      schedulePaint();
    }

    function constrainPan() {
      const xLimit = Math.max(0, (layout.width * pose.scale - layout.pane) / 2) + layout.pane * .25;
      const yLimit = Math.max(0, (layout.height * pose.scale - layout.viewport) / 2) + layout.viewport * .25;
      pose.x = clamp(pose.x, -xLimit, xLimit);
      pose.y = clamp(pose.y, -yLimit, yLimit);
    }

    function setMode(nextMode) {
      mode = nextMode;
      viewer.dataset.mode = mode;
      viewer.removeAttribute("data-flipped");
      modes.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.setMode === mode)));
      rightPane.hidden = mode !== "parallel";
      divider.hidden = mode !== "slide";
      blend.hidden = mode !== "opacity";
      after.hidden = mode === "parallel" || mode === "plan";
      measure();
    }

    function resetPose() {
      Object.assign(pose, { scale: 1, x: 0, y: 0, split: 50 });
      schedulePaint();
    }

    const sheetNav = viewer.querySelector(".sheet-nav");
    const sourceNote = viewer.querySelector(".source-note");
    const sheetName = sheetNav.querySelector(".sheet-name");
    const sheetCount = sheetNav.querySelector(".sheet-count");
    const model = leftPane.querySelector("img");
    let album = null;
    let sheetIndex = 0;
    let selection = 0;
    const controlTimers = new Map();
    function revealControl(name, delay) {
      viewer.classList.add(name);
      clearTimeout(controlTimers.get(name));
      controlTimers.set(name, setTimeout(() => {
        viewer.classList.remove(name);
        controlTimers.delete(name);
      }, delay));
    }
    function hideControls() {
      for (const [name, timer] of controlTimers) {
        clearTimeout(timer);
        viewer.classList.remove(name);
      }
      controlTimers.clear();
    }
    viewer.addEventListener("pointermove", event => {
      if (album && event.pointerType === "mouse") revealControl("show-arrows", 1100);
    });
    viewer.addEventListener("pointerleave", () => {
      if (album) viewer.classList.remove("show-arrows");
    });
    sheetNav.querySelector(".prev").addEventListener("click", () => turnSheet(-1));
    sheetNav.querySelector(".next").addEventListener("click", () => turnSheet(1));

    // Keep the current sheet visible until the requested one has decoded.
    async function turnSheet(step) {
      if (!album) return;
      const sheets = album.sheets;
      viewer.classList.remove("show-zoom");
      const current = ++selection;
      const index = sheetIndex = (sheetIndex + step + sheets.length) % sheets.length;
      const sheet = sheets[index];
      const incoming = new Image();
      incoming.src = "interior-images/" + sheet.src;
      try {
        await incoming.decode();
      } catch {
        if (current === selection) {
          sheetName.textContent = sheet.name + " 加载失败";
          sheetCount.textContent = (index + 1) + " / " + sheets.length;
        }
        return;
      }
      if (current !== selection || !album) return;
      imageRatio = incoming.naturalWidth / incoming.naturalHeight;
      model.alt = sheet.name;
      model.src = incoming.src;
      sheetName.textContent = sheet.name;
      sheetCount.textContent = String(index + 1).padStart(2, "0") + " / " + sheets.length;
      viewer.classList.remove("loading");
      resetPose();
      measure();
      if (step && model.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        model.animate([{ transform: "translateX(" + step * 18 + "px)", opacity: .82 },
                       { transform: "translateX(0)", opacity: 1 }], { duration: 235, easing: "ease-out" });
      }
      const adjacent = new Image();
      adjacent.src = "interior-images/" + sheets[(index + (step || 1) + sheets.length) % sheets.length].src;
    }
    function openViewer(project, preview, kind) {
      if (dialog.open) return;
      album = project.sheets ? project : null;
      viewer.classList.toggle("is-album", !!album);
      sheetNav.hidden = !album;
      sheetIndex = 0;
      const isPlan = !!project.plan || !!album;
      sourceNote.hidden = isPlan;
      sourceNote.textContent = isPlan ? "" : (project.credit || "SU模型截图来源网络");
      imageRatio = project.ratio || .75;
      dialog.setAttribute("aria-label", project.name + " · " + kind);
      stage.setAttribute("aria-label", kind);
      viewer.classList.add("loading");
      viewer.style.setProperty("--preview", 'url("' + preview + '")');
      if (album) {
        sheetNav.setAttribute("aria-label", kind + "翻页");
        sheetName.textContent = album.name;
        sheetCount.textContent = "";
        turnSheet(0);
      } else {
        const current = ++selection;
        model.alt = isPlan ? project.name + " 彩平图" : "SketchUp 模型";
        model.src = "interior-images/" + (project.plan || project.model);
        const images = [model];
        if (!isPlan) {
          const render = rightPane.querySelector("img");
          after.src = render.src = "interior-images/" + project.render;
          images.push(after, render);
        }
        Promise.allSettled(images.map(image => image.decode())).then(() => {
          if (selection === current) viewer.classList.remove("loading");
        });
      }
      dialog.showModal();
      setActive(null);
      resetPose();
      setMode(isPlan ? "plan" : "slide");
      close.focus({ preventScroll: true });
      if (viewer.requestFullscreen) viewer.requestFullscreen().then(() => {
        if (!dialog.open && document.fullscreenElement === viewer) document.exitFullscreen().catch(() => {});
      }).catch(() => {});
    }

    function closeViewer() {
      if (!dialog.open) return;
      const wasFullscreen = document.fullscreenElement === viewer;
      nativeFullscreen = false;
      ++selection;
      hideControls();
      album = null;
      viewer.classList.remove("is-album");
      sheetNav.hidden = true;
      dialog.close();
      if (wasFullscreen) document.exitFullscreen().catch(() => {});
      model.style.translate = "";
      points.clear();
      gesture = null;
      stage.classList.remove("is-panning");
      returnToStack();
    }

    close.addEventListener("click", closeViewer);
    dialog.addEventListener("cancel", event => {
      event.preventDefault();
      closeViewer();
    });
    document.addEventListener("fullscreenchange", () => {
      if (document.fullscreenElement === viewer) nativeFullscreen = true;
      else if (nativeFullscreen) closeViewer();
      measure();
    });
    window.addEventListener("resize", measure);
    modes.forEach(button => button.addEventListener("click", () => {
      if (mode === "flip" && button.dataset.setMode === "flip") viewer.toggleAttribute("data-flipped");
      else setMode(button.dataset.setMode);
    }));
    blend.querySelector("input").addEventListener("input", event => viewer.style.setProperty("--blend", event.target.value / 100));

    function pointInPane(point) {
      const pane = mode === "parallel" && point.x >= rightPane.getBoundingClientRect().left ? rightPane : leftPane;
      const rect = pane.getBoundingClientRect();
      return { x: point.x - rect.left, y: point.y - rect.top };
    }

    function zoomAt(scale, point, previous = point) {
      const a = pointInPane(previous);
      const b = pointInPane(point);
      const next = clamp(scale, 1, 5);
      if (album && next !== pose.scale) revealControl("show-zoom", 1200);
      const ratio = next / pose.scale;
      pose.x = b.x - layout.pane / 2 - (a.x - layout.pane / 2 - pose.x) * ratio;
      pose.y = b.y - layout.viewport / 2 - (a.y - layout.viewport / 2 - pose.y) * ratio;
      pose.scale = next;
      if (album && next === 1) pose.x = pose.y = 0;
      constrainPan();
      schedulePaint();
    }

    function setSplit(point) {
      const local = pointInPane(point);
      const width = layout.width * pose.scale;
      const left = (layout.pane - width) / 2 + pose.x;
      pose.split = clamp((local.x - left) / width * 100, 0, 100);
      schedulePaint();
    }

    const eventPoint = event => ({ x: event.clientX, y: event.clientY });
    function pinchState() {
      const [a, b] = points.values();
      return { center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) };
    }

    stage.addEventListener("pointerdown", event => {
      if (event.button !== 0 || points.size >= 2) return;
      event.preventDefault();
      stage.setPointerCapture(event.pointerId);
      const point = eventPoint(event);
      points.set(event.pointerId, point);
      if (points.size === 2) {
        model.style.translate = "";
        gesture = { kind: "pinch", ...pinchState() };
      } else if (album && event.pointerType === "touch" && pose.scale === 1) {
        gesture = { kind: "swipe", start: point };
      } else {
        const kind = mode === "slide" && divider.contains(event.target) ? "split" : "pan";
        gesture = { kind, start: point, last: point, moved: false };
      }
    });

    stage.addEventListener("pointermove", event => {
      const point = eventPoint(event);
      if (!points.has(event.pointerId)) {
        if (mode === "slide" && !gesture && event.pointerType === "mouse" && event.buttons === 0) setSplit(point);
        return;
      }
      points.set(event.pointerId, point);
      if (gesture.kind === "pinch") {
        const next = pinchState();
        zoomAt(pose.scale * next.distance / gesture.distance, next.center, gesture.center);
        gesture = { kind: "pinch", ...next };
      } else if (gesture.kind === "swipe") {
        const dx = point.x - gesture.start.x;
        const dy = point.y - gesture.start.y;
        if (Math.abs(dx) > Math.abs(dy)) model.style.translate = clamp(dx * .38, -95, 95) + "px";
      } else if (gesture.kind === "split") {
        setSplit(point);
      } else {
        gesture.moved ||= Math.hypot(point.x - gesture.start.x, point.y - gesture.start.y) > 4;
        if (!gesture.moved || (album && event.pointerType === "touch" && pose.scale === 1)) return;
        stage.classList.add("is-panning");
        pose.x += point.x - gesture.last.x;
        pose.y += point.y - gesture.last.y;
        constrainPan();
        if (mode === "slide" && event.pointerType === "mouse") setSplit(point);
        else schedulePaint();
        gesture.last = point;
      }
    });

    function endPointer(event) {
      if (!points.has(event.pointerId)) return;
      points.delete(event.pointerId);
      if (points.size) {
        const point = points.values().next().value;
        gesture = { kind: "pan", start: point, last: point, moved: true };
      } else {
        if (gesture?.kind === "swipe") {
          const dx = event.clientX - gesture.start.x;
          const dy = event.clientY - gesture.start.y;
          const offset = model.style.translate;
          model.style.translate = "";
          if (event.type === "pointerup" && Math.abs(dx) >= Math.min(60, layout.pane * .12) &&
              Math.abs(dx) > Math.abs(dy) * 1.4) {
            turnSheet(dx < 0 ? 1 : -1);
          } else if (offset && model.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
            model.animate([{ translate: offset }, { translate: "0px" }], { duration: 160, easing: "ease-out" });
          }
        }
        if (event.type === "pointerup" && gesture?.kind === "pan" && !gesture.moved) {
          if (mode === "flip") viewer.toggleAttribute("data-flipped");
          if (mode === "slide") setSplit(eventPoint(event));
        }
        gesture = null;
        stage.classList.remove("is-panning");
      }
    }
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(type => stage.addEventListener(type, endPointer));
    stage.addEventListener("wheel", event => {
      event.preventDefault();
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 120 : 1);
      const point = eventPoint(event);
      zoomAt(pose.scale * Math.exp(-delta * .002), point);
      if (mode === "slide") setSplit(point);
    }, { passive: false });
    document.querySelector(".zoom-tools").addEventListener("click", event => {
      const action = event.target.closest("[data-zoom]")?.dataset.zoom;
      if (!action) return;
      if (album) revealControl("show-zoom", 1200);
      if (action === "reset") resetPose();
      else {
        const rect = leftPane.getBoundingClientRect();
        zoomAt(pose.scale * (action === "in" ? 1.25 : .8), { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      }
    });
    divider.addEventListener("keydown", event => {
      const next = { ArrowLeft: pose.split - 3, ArrowRight: pose.split + 3, Home: 0, End: 100 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      pose.split = clamp(next, 0, 100);
      schedulePaint();
    });

    // Keep the final section independent of the hero video and opening animation.
    function loadShards() {
      const gpu = document.createElement("script");
      const start = () => {
        const effect = document.createElement("script");
        effect.src = "interior-images/aero-shards.js";
        document.head.append(effect);
      };
      if (!navigator.gpu) return start();
      gpu.onload = gpu.onerror = start;
      gpu.src = "interior-images/aero-gpu.js";
      document.head.append(gpu);
    }
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        loadShards();
      }, { rootMargin: "450px 0px" });
      observer.observe(shelf);
    } else loadShards();
})();
