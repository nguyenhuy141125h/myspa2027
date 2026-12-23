"use strict";

const $ = (selector) => document.querySelector(selector);
const all = (selector) => document.querySelectorAll(selector);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const hoverPointer = matchMedia("(hover: hover)");

function scrollToSection(selector) {
    $(selector)?.scrollIntoView({
        behavior: reduceMotion.matches ? "auto" : "smooth",
        block: "start",
    });
}

// Menu điều hướng
const nav = $("#nav");
const menuButton = $(".mobile");
const dropdowns = all(".dropdown > button");

function closeMenus() {
    dropdowns.forEach((button) =>
        button.setAttribute("aria-expanded", "false"),
    );
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
}

dropdowns.forEach((trigger) => {
    trigger.addEventListener("click", () => {
        const wasOpen = trigger.getAttribute("aria-expanded") === "true";
        dropdowns.forEach((button) =>
            button.setAttribute("aria-expanded", "false"),
        );
        trigger.setAttribute("aria-expanded", String(!wasOpen));
    });
    trigger.parentElement.addEventListener("keydown", (event) => {
        const key = event.key;
        if (
            key !== "ArrowDown" &&
            key !== "ArrowUp" &&
            key !== "Home" &&
            key !== "End"
        )
            return;
        const buttons = Array.from(
            trigger.nextElementSibling.querySelectorAll("button:not(:disabled), a"),
        );
        const index = buttons.indexOf(event.target);
        if (index < 0 && (key === "Home" || key === "End")) return;
        event.preventDefault();
        trigger.setAttribute("aria-expanded", "true");
        let next = 0;
        if (key === "End") next = buttons.length - 1;
        else if (key === "ArrowUp")
            next = index <= 0 ? buttons.length - 1 : index - 1;
        else if (key === "ArrowDown") next = (index + 1) % buttons.length;
        buttons[next]?.focus();
    });
});

menuButton.addEventListener("click", () => {
    if (nav.classList.contains("open")) {
        closeMenus();
        return;
    }
    nav.classList.add("open");
    menuButton.setAttribute("aria-expanded", "true");
    nav.querySelector("a, button")?.focus({ preventScroll: true });
});

document.addEventListener("click", (event) => {
    if (!event.target.closest(".dropdown > button, .mobile")) closeMenus();
});
document.addEventListener("focusin", (event) => {
    dropdowns.forEach((button) => {
        if (!button.parentElement.contains(event.target))
            button.setAttribute("aria-expanded", "false");
    });
    if (nav.classList.contains("open") && !event.target.closest("nav, .mobile"))
        closeMenus();
});
document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const active = $('.dropdown > button[aria-expanded="true"]');
    if (active) {
        active.setAttribute("aria-expanded", "false");
        active.focus();
    } else if (nav.classList.contains("open")) {
        closeMenus();
        menuButton.focus();
    }
});

all("[data-scroll]").forEach((button) => {
    button.addEventListener("click", () =>
        scrollToSection(button.dataset.scroll),
    );
});

// Nội dung tính năng của phần mềm Myspa hiện tại.
let currentTask = 0;
const productViews = all("#san-pham [data-feature]");
const taskTabs = all("[data-task-tab]");

function showProduct(task = currentTask) {
    currentTask = Number(task);
    productViews.forEach((view) => {
        view.hidden = Number(view.dataset.feature) !== currentTask;
    });
    taskTabs.forEach((button) => {
        button.setAttribute(
            "aria-pressed",
            String(Number(button.dataset.taskTab) === currentTask),
        );
    });
}

taskTabs.forEach((button) => {
    button.addEventListener("click", () =>
        showProduct(button.dataset.taskTab),
    );
});
all("[data-show-task]").forEach((button) => {
    button.addEventListener("click", () => {
        showProduct(button.dataset.showTask);
        scrollToSection("#san-pham");
    });
});
// Hai bộ chọn trong biểu mẫu. Các option, nhãn và biểu tượng đều có trong HTML.
const chosenModel = $("#chosenModel");

function bindPicker(id) {
    const native = document.getElementById(id);
    const box = native.parentElement;
    const trigger = box.querySelector(".pickTrigger");
    const list = box.querySelector(".pickList");
    const options = list.querySelectorAll('[role="option"]');
    const values = trigger.querySelectorAll(".pickValue");
    let focusIndex = native.selectedIndex;
    let typed = "";
    let typeTimer;

    function close() {
        list.hidden = true;
        box.classList.remove("opened");
        trigger.setAttribute("aria-expanded", "false");
        trigger.removeAttribute("aria-activedescendant");
        typed = "";
    }

    function choose(index) {
        index = Number(index);
        if (index < 0 || index >= options.length) return;
        native.selectedIndex = index;
        options.forEach((option, i) =>
            option.setAttribute("aria-selected", String(i === index)),
        );
        values.forEach(
            (value) => (value.hidden = Number(value.dataset.value) !== index),
        );
        if (id === "kind") {
            chosenModel.hidden = true;
            $("#tu-van").dataset.industry = String(index);
        }
        close();
    }

    function focusOption(index) {
        focusIndex = (index + options.length) % options.length;
        options.forEach((option, i) =>
            option.classList.toggle("focused", i === focusIndex),
        );
        const option = options[focusIndex];
        trigger.setAttribute("aria-activedescendant", option.id);
        if (option.offsetTop < list.scrollTop)
            list.scrollTop = option.offsetTop;
        if (
            option.offsetTop + option.offsetHeight >
            list.scrollTop + list.clientHeight
        ) {
            list.scrollTop =
                option.offsetTop + option.offsetHeight - list.clientHeight;
        }
    }

    function fitList() {
        const rect = trigger.getBoundingClientRect();
        const below = innerHeight - rect.bottom - 18;
        const above = rect.top - 96;
        const openAbove = below < options.length * 52 + 16 && above > below;
        list.classList.toggle("above", openAbove);
        list.style.maxHeight =
            Math.max(105, Math.min(320, openAbove ? above : below)) + "px";
    }

    function open() {
        closeOtherPickers(box);
        list.hidden = false;
        box.classList.add("opened");
        trigger.setAttribute("aria-expanded", "true");
        fitList();
        focusOption(native.selectedIndex);
    }

    options.forEach((option, index) => {
        option.addEventListener("mousedown", (event) => event.preventDefault());
        option.addEventListener("click", () => {
            choose(index);
            trigger.focus({ preventScroll: true });
        });
    });

    trigger.addEventListener("click", () => (list.hidden ? open() : close()));
    trigger.addEventListener("keydown", (event) => {
        const key = event.key;
        if (key === "Escape" || key === "Tab") {
            close();
            return;
        }
        if (key === "Enter" || key === " ") {
            event.preventDefault();
            list.hidden ? open() : choose(focusIndex);
            return;
        }
        if (
            key === "ArrowDown" ||
            key === "ArrowUp" ||
            key === "Home" ||
            key === "End"
        ) {
            event.preventDefault();
            if (list.hidden) open();
            focusOption(
                key === "Home"
                    ? 0
                    : key === "End"
                      ? options.length - 1
                      : focusIndex + (key === "ArrowDown" ? 1 : -1),
            );
            return;
        }
        if (
            key.length === 1 &&
            !event.ctrlKey &&
            !event.metaKey &&
            !event.altKey
        ) {
            event.preventDefault();
            if (list.hidden) open();
            clearTimeout(typeTimer);
            typed += key.toLowerCase();
            typeTimer = setTimeout(() => (typed = ""), 650);
            const plain = (text) =>
                text
                    .normalize("NFD")
                    .replace(/[\u0300-\u036f]/g, "")
                    .replace(/đ/g, "d")
                    .toLowerCase();
            for (let i = 0; i < native.options.length; i++) {
                if (plain(native.options[i].text).startsWith(plain(typed))) {
                    focusOption(i);
                    break;
                }
            }
        }
    });

    document.addEventListener("pointerdown", (event) => {
        if (!box.contains(event.target)) close();
    });
    document.addEventListener("focusin", (event) => {
        if (!box.contains(event.target)) close();
    });
    window.addEventListener("resize", () => {
        if (!list.hidden) fitList();
    });
    window.addEventListener(
        "scroll",
        () => {
            if (!list.hidden) fitList();
        },
        { passive: true },
    );
    document.getElementById(id + "Label").addEventListener("click", () => {
        trigger.focus();
        trigger.click();
    });

    // Đồng bộ với select HTML khi một nút khác yêu cầu chọn giá trị.
    native.addEventListener("change", () => choose(native.selectedIndex));
    choose(native.selectedIndex);
    return { choose, close, box };
}

function closeOtherPickers(activeBox) {
    if (kindPicker.box !== activeBox) kindPicker.close();
    if (needPicker.box !== activeBox) needPicker.close();
}

const kindPicker = bindPicker("kind");
const needPicker = bindPicker("need");

function selectConsult(industry, need) {
    kindPicker.choose(industry);
    needPicker.choose(need);
}

$("#chosenModel button").addEventListener("click", () => {
    chosenModel.hidden = true;
    $("#kind")
        .parentElement.querySelector(".pickTrigger")
        .focus({ preventScroll: true });
});
$("#appConsult").addEventListener("click", () => {
    needPicker.choose(4);
    scrollToSection("#tu-van");
});
$("#aiConsult").addEventListener("click", () => needPicker.choose(5));

$("#chainConsult").addEventListener("click", () => selectConsult(5, 3));

// Ảnh giới thiệu đổi theo từng vai trò AI.
const heroStage = $(".heroStage");
const heroControls = $(".heroControls");
const heroChoices = Array.from(heroControls.querySelectorAll("[aria-controls]"));
const heroScenes = heroChoices.map((choice) =>
    document.getElementById(choice.getAttribute("aria-controls")),
);
let heroIndex = 0;
let heroManuallySelected = false;
let heroVisible = false;
let heroTimer;

function showHeroScene(index) {
    heroIndex = index;
    heroChoices.forEach((choice, position) => {
        const selected = position === heroIndex;
        choice.setAttribute("aria-pressed", String(selected));
        heroScenes[position].setAttribute("aria-hidden", String(!selected));
    });
}

function scheduleHeroScene() {
    clearTimeout(heroTimer);
    if (
        heroManuallySelected ||
        reduceMotion.matches ||
        !heroVisible ||
        document.hidden ||
        (hoverPointer.matches && heroStage.matches(":hover")) ||
        heroChoices.some((choice) => choice.matches(":focus-visible"))
    ) {
        return;
    }
    heroTimer = setTimeout(() => {
        showHeroScene((heroIndex + 1) % heroScenes.length);
        scheduleHeroScene();
    }, 5500);
}

heroControls.hidden = false;
heroChoices.forEach((choice, index) => {
    choice.addEventListener("click", () => {
        heroManuallySelected = true;
        showHeroScene(index);
        scheduleHeroScene();
    });
});
["mouseenter", "mouseleave"].forEach((event) => {
    heroStage.addEventListener(event, scheduleHeroScene);
});
["focusin", "focusout"].forEach((event) => {
    heroControls.addEventListener(event, () => requestAnimationFrame(scheduleHeroScene));
});
document.addEventListener("visibilitychange", scheduleHeroScene);
reduceMotion.addEventListener("change", scheduleHeroScene);
new IntersectionObserver(([entry]) => {
    heroVisible = entry.intersectionRatio >= 0.15;
    scheduleHeroScene();
}, { threshold: 0.15 }).observe(heroStage);

// Chuyển giữa các tình huống sử dụng AI.
const scenarioChoices = all(".workflowChoices button");
scenarioChoices.forEach((choice) => {
    choice.addEventListener("click", () => {
        scenarioChoices.forEach((button) => {
            const selected = button === choice;
            button.setAttribute("aria-pressed", String(selected));
            document.getElementById(button.getAttribute("aria-controls")).hidden = !selected;
        });
    });
});
all("[data-workflow-preview]").forEach((link) => {
    link.addEventListener("click", () => {
        document.getElementById(link.dataset.workflowPreview).click();
    });
});

// Chuyển nội dung góc nhìn dữ liệu giữa bố cục desktop và mobile.
const aiChoices = all(".aiSelect");
const aiPanels = Array.from(aiChoices, (choice) =>
    document.getElementById(choice.getAttribute("aria-controls")),
);
const aiHome = $("#aiHome");
const aiMobile = matchMedia("(max-width:760px)");
let activeAI = $('.aiSelect[aria-pressed="true"]');

function placeAIPanels() {
    aiChoices.forEach((choice, index) => {
        const panel = aiPanels[index];
        const parent = aiMobile.matches ? choice.closest(".aiChoice") : aiHome;
        if (panel.parentElement !== parent) parent.append(panel);
    });
    aiHome.hidden = aiMobile.matches;
}
function chooseAI(choice, scroll = false) {
    activeAI = choice;
    aiChoices.forEach((button, index) => {
        const selected = button === activeAI;
        button.setAttribute("aria-pressed", String(selected));
        aiPanels[index].hidden = !selected;
    });
    placeAIPanels();
    if (scroll && aiMobile.matches)
        choice.scrollIntoView({
            block: "start",
            behavior: reduceMotion.matches ? "auto" : "smooth",
        });
}
aiChoices.forEach((choice) =>
    choice.addEventListener("click", () => chooseAI(choice, true)),
);
aiMobile.addEventListener("change", placeAIPanels);
chooseAI(activeAI);

// Dải ảnh cuộn liên tục. Bản lặp chỉ dùng để nối hình ảnh khi sang vòng mới.
const galleryViewport = $(".beautyGalleryViewport");
const galleryGrid = $(".beautyGalleryGrid");
const galleryCopy = galleryGrid.cloneNode(true);
galleryCopy.setAttribute("aria-hidden", "true");
galleryGrid.after(galleryCopy);

let galleryManuallyPaused = false;
let galleryVisible = false;
let galleryFrame;
let galleryCycle = 0;
let galleryPosition = 0;
let galleryTime = 0;

function advanceGallery(time) {
    const elapsed = Math.min(time - galleryTime, 50);
    const distance = elapsed * (galleryCycle / 40000);
    galleryPosition = (galleryPosition + distance) % galleryCycle;
    galleryViewport.scrollLeft = galleryPosition;
    galleryTime = time;
    galleryFrame = requestAnimationFrame(advanceGallery);
}

function updateGallery() {
    cancelAnimationFrame(galleryFrame);
    if (
        galleryManuallyPaused ||
        reduceMotion.matches ||
        !galleryVisible ||
        !galleryCycle ||
        galleryViewport.matches(":focus-within") ||
        (hoverPointer.matches && galleryViewport.matches(":hover"))
    ) {
        return;
    }

    galleryPosition = galleryViewport.scrollLeft % galleryCycle;
    galleryTime = performance.now();
    galleryFrame = requestAnimationFrame(advanceGallery);
}

function pauseGalleryAutoplay() {
    galleryManuallyPaused = true;
    updateGallery();
}

["mouseenter", "focusin"].forEach((eventName) => {
    galleryViewport.addEventListener(eventName, updateGallery);
});
["mouseleave", "focusout"].forEach((eventName) => {
    galleryViewport.addEventListener(eventName, () => requestAnimationFrame(updateGallery));
});
galleryViewport.addEventListener("touchstart", pauseGalleryAutoplay, {
    passive: true,
});
galleryViewport.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") pauseGalleryAutoplay();
});
reduceMotion.addEventListener("change", updateGallery);
new ResizeObserver(() => {
    galleryCycle = galleryCopy.offsetLeft - galleryGrid.offsetLeft;
    updateGallery();
}).observe(galleryGrid);
new IntersectionObserver(([entry]) => {
    galleryVisible = entry.isIntersecting;
    updateGallery();
}).observe(galleryViewport);

// Carousel câu chuyện: chỉ sắp xếp và hiện/ẩn các article đã viết sẵn.
const customerCards = $(".customerCards");
const cards = customerCards.querySelectorAll(".clientCard");
const dots = all(".caseDots span");
const desktop = matchMedia("(min-width:1061px)");
const tablet = matchMedia("(min-width:736px)");
let activeCard = 0;

function showCards(step = 0) {
    activeCard = (activeCard + step + cards.length) % cards.length;
    const count = desktop.matches ? 3 : tablet.matches ? 2 : 1;
    cards.forEach((card, i) => {
        const order = (i - activeCard + cards.length) % cards.length;
        card.hidden = order >= count;
        card.style.order = String(order);
    });
    dots.forEach((dot, i) => dot.classList.toggle("active", i === activeCard));
}
$("#casePrev").addEventListener("click", () => showCards(-1));
$("#caseNext").addEventListener("click", () => showCards(1));
desktop.addEventListener("change", () => showCards());
tablet.addEventListener("change", () => showCards());
cards.forEach((card) => {
    const image = card.querySelector(".clientAvatar img");
    if (!image) return;
    const finish = () =>
        image.classList.toggle("loaded", image.naturalWidth > 0);
    image.addEventListener("load", finish);
    image.addEventListener("error", finish);
    if (image.complete) finish();
});
let cardSwipeStart;
customerCards.addEventListener(
    "touchstart",
    (event) => {
        cardSwipeStart = event.touches[0];
    },
    { passive: true },
);
customerCards.addEventListener(
    "touchend",
    (event) => {
        if (!cardSwipeStart) return;
        const point = event.changedTouches[0];
        const dx = point.clientX - cardSwipeStart.clientX;
        const dy = point.clientY - cardSwipeStart.clientY;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5)
            showCards(dx < 0 ? 1 : -1);
        cardSwipeStart = null;
    },
    { passive: true },
);
showCards();

// Danh mục ngành nghề. Mỗi ngành có hộp thoại HTML riêng.
all(".groupToggle").forEach((button) => {
    button.addEventListener("click", () => {
        button.setAttribute(
            "aria-expanded",
            String(button.getAttribute("aria-expanded") !== "true"),
        );
    });
});
const modal = $("#modal");
const dialogPanels = all(".dialogPanel");

function openDialog(id) {
    const panel = document.getElementById(id);
    if (!panel) return;
    dialogPanels.forEach((dialog) => (dialog.hidden = dialog !== panel));
    modal.setAttribute("aria-labelledby", panel.querySelector("h3").id);
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    modal.querySelector(".close").focus();
}

all("[data-dialog]").forEach((button) => {
    button.addEventListener("click", () => openDialog(button.dataset.dialog));
});
modal.querySelector(".close").addEventListener("click", () => modal.close());
modal.addEventListener("click", (event) => {
    if (event.target !== modal) return;
    const rect = modal.getBoundingClientRect();
    if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
    )
        modal.close();
});
all("[data-dialog-task]").forEach((button) => {
    button.addEventListener("click", () => {
        modal.close();
        showProduct(button.dataset.task);
        scrollToSection("#san-pham");
    });
});
all("[data-dialog-ask]").forEach((button) => {
    button.addEventListener("click", () => {
        selectConsult(button.dataset.industry, button.dataset.need);
        if (button.hasAttribute("data-model")) {
            chosenModel.querySelector("span").textContent = button
                .closest(".dialogPanel")
                .querySelector("h3").textContent;
            chosenModel.hidden = false;
        }
        modal.close();
        scrollToSection("#tu-van");
    });
});

// Tạo lời nhắn từ lựa chọn của người dùng trong biểu mẫu HTML.
// Không có dữ liệu cố định lưu bằng JavaScript.
function setCopyState(state) {
    $(".copyDefault").hidden = state !== "default";
    $(".copyDone").hidden = state !== "done";
    $(".copySelect").hidden = state !== "select";
}
$("#consult").addEventListener("click", () => {
    const kind = chosenModel.hidden
        ? $("#kind").value
        : chosenModel.querySelector("span").textContent;
    const need = $("#need").value;
    $("#draftKind").textContent = kind.toLowerCase();
    $("#draftNeed").textContent = need.charAt(0).toLowerCase() + need.slice(1);
    $("#draftAsk").textContent = $("#need").selectedIndex === 5
        ? "Nhờ Myspa tư vấn các tính năng AI Agent phù hợp và thời điểm triển khai."
        : "Nhờ bạn báo giá và tư vấn cách triển khai cho nhân viên.";
    setCopyState("default");
    openDialog("contact-panel");
});
$("#copy").addEventListener("click", async () => {
    const draft = $(".draft");
    try {
        await navigator.clipboard.writeText(draft.textContent.trim());
        setCopyState("done");
    } catch {
        const range = document.createRange();
        range.selectNodeContents(draft);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        setCopyState("select");
    }
});
