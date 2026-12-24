"use strict";

const $ = (selector) => document.querySelector(selector);
const all = (selector) => document.querySelectorAll(selector);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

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
            trigger.nextElementSibling.querySelectorAll(
                "button:not(:disabled), a",
            ),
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

// Màn hình giới thiệu phần mềm: hiện ảnh ứng với ngành và tính năng được chọn.
let currentIndustry = 0;
let currentTask = 0;
const productImages = all(".productImage");
const taskTabs = all("[data-task-tab]");

function showProduct(industry = currentIndustry, task = currentTask) {
    currentIndustry = Number(industry);
    currentTask = Number(task);
    productImages.forEach((image) => {
        image.hidden =
            Number(image.dataset.industry) !== currentIndustry ||
            Number(image.dataset.feature) !== currentTask;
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
        showProduct(currentIndustry, button.dataset.taskTab),
    );
});
all("[data-show-task]").forEach((button) => {
    button.addEventListener("click", () => {
        showProduct(currentIndustry, button.dataset.showTask);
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
        if (id === "need" && index !== 5) $("#consultRole").hidden = true;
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

// Banner tự chuyển ảnh — không sinh ảnh bằng JS.
const sceneStage = $("#sceneStage");
const slides = sceneStage.querySelectorAll(".frame");
const heroBadge = $(".ai27-heroWorkforce");
const heroBadgeIcon = heroBadge.querySelector(".ico");
const heroBadgeTitle = heroBadge.querySelector("strong");
const heroBadgeDetail = heroBadge.querySelector("small");
let activeSlide = 0;
let playing = !reduceMotion.matches;
let reelVisible = true;
let slideTimer;
let swipeOrigin;
let lastSwipe = -1000;

function stopSlideTimer() {
    clearTimeout(slideTimer);
}
function planNextSlide() {
    stopSlideTimer();
    if (reelVisible && playing && !document.hidden) {
        slideTimer = setTimeout(() => showSlide(activeSlide + 1), 5000);
    }
}
function updateSlideLabel() {
    sceneStage.setAttribute(
        "aria-label",
        slides[activeSlide].dataset.label +
            ". Nhấn để xem ảnh tiếp theo. Dùng phím trái hoặc phải để chuyển ảnh.",
    );
}
function showSlide(index) {
    activeSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, i) =>
        slide.classList.toggle("current", i === activeSlide),
    );
    const activeFrame = slides[activeSlide];
    heroBadgeIcon.className = `fa-solid ${activeFrame.dataset.badgeIcon} ico`;
    heroBadgeTitle.textContent = activeFrame.dataset.badgeTitle;
    heroBadgeDetail.textContent = activeFrame.dataset.badgeDetail;
    updateSlideLabel();
    planNextSlide();
}
$("#launch").addEventListener("click", () => {
    const slide = slides[activeSlide];
    selectConsult(slide.dataset.industry, 5);
    $("#consultRole").hidden = true;
    scrollToSection("#tu-van");
});
sceneStage.addEventListener("click", () => {
    if (performance.now() - lastSwipe > 450) showSlide(activeSlide + 1);
});
sceneStage.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showSlide(activeSlide + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        showSlide(activeSlide + (event.key === "ArrowRight" ? 1 : -1));
    }
});
sceneStage.addEventListener(
    "touchstart",
    (event) => {
        swipeOrigin = event.touches[0];
        stopSlideTimer();
    },
    { passive: true },
);
sceneStage.addEventListener(
    "touchend",
    (event) => {
        const point = event.changedTouches[0];
        if (
            swipeOrigin &&
            Math.abs(point.clientX - swipeOrigin.clientX) > 38 &&
            Math.abs(point.clientX - swipeOrigin.clientX) >
                Math.abs(point.clientY - swipeOrigin.clientY)
        ) {
            lastSwipe = performance.now();
            showSlide(
                activeSlide + (point.clientX < swipeOrigin.clientX ? 1 : -1),
            );
        }
        swipeOrigin = null;
        planNextSlide();
    },
    { passive: true },
);
sceneStage.addEventListener("touchcancel", () => {
    swipeOrigin = null;
    planNextSlide();
});
document.addEventListener("visibilitychange", planNextSlide);
reduceMotion.addEventListener("change", () => {
    playing = !reduceMotion.matches;
    updateSlideLabel();
    planNextSlide();
});
if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
        reelVisible = entries[0].isIntersecting;
        planNextSlide();
    }).observe($(".showreel"));
}
showSlide(0);

// Chọn hồ sơ nhân sự số; không gửi hoặc thay đổi dữ liệu thực.
const aiChoices = Array.from(all("[data-ai-role]"));
const aiPanels = all(".ai27-rolePanel");
function chooseAI(choice) {
    $(".ai27-roleDetails").hidden = false;
    aiChoices.forEach((button) =>
        button.setAttribute("aria-pressed", String(button === choice)),
    );
    aiPanels.forEach((panel) => {
        panel.hidden = panel.id !== choice.getAttribute("aria-controls");
    });
    all("[data-ai-connection]").forEach((line) =>
        line.classList.toggle(
            "is-active",
            line.dataset.aiConnection === choice.id,
        ),
    );
}
aiChoices.forEach((choice) =>
    choice.addEventListener("click", () => chooseAI(choice)),
);
const initialAI =
    aiChoices.find((choice) => choice.getAttribute("aria-pressed") === "true") ??
    aiChoices[0];
if (initialAI) chooseAI(initialAI);
all("[data-ai-target]").forEach((link) =>
    link.addEventListener("click", () =>
        chooseAI(document.getElementById(link.dataset.aiTarget)),
    ),
);

function bindChoiceKeyboard(buttons, choose) {
    buttons.forEach((button, index) =>
        button.addEventListener("keydown", (event) => {
            const offsets = {
                ArrowRight: 1,
                ArrowDown: 1,
                ArrowLeft: -1,
                ArrowUp: -1,
            };
            if (!(event.key in offsets)) return;
            event.preventDefault();
            const next =
                buttons[
                    (index + offsets[event.key] + buttons.length) %
                        buttons.length
                ];
            choose(next);
            next.focus();
        }),
    );
}
bindChoiceKeyboard(aiChoices, chooseAI);

// Dải ảnh hoạt động có thể tạm dừng bằng chuột hoặc bàn phím.
const photoTrack = $(".filmTrack");
const film = $(".salonFilm");
function setFilmPaused(paused) {
    photoTrack.classList.toggle("paused", paused);
    film.setAttribute("aria-pressed", String(paused));
    film.setAttribute(
        "aria-label",
        paused
            ? "Dải ảnh ngành làm đẹp. Nhấn để tiếp tục chuyển ảnh."
            : "Dải ảnh ngành làm đẹp. Nhấn để tạm dừng dải ảnh.",
    );
}
setFilmPaused(reduceMotion.matches);
reduceMotion.addEventListener("change", () =>
    setFilmPaused(reduceMotion.matches),
);
film.addEventListener("click", () =>
    setFilmPaused(!photoTrack.classList.contains("paused")),
);
film.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setFilmPaused(!photoTrack.classList.contains("paused"));
    }
});

const consultRole = $("#consultRole");
all("[data-consult-role]").forEach((button) =>
    button.addEventListener("click", () => {
        needPicker.choose(5);
        consultRole.querySelector("span").textContent =
            button.dataset.consultRole;
        consultRole.hidden = false;
        scrollToSection("#tu-van");
    }),
);
consultRole.querySelector("button").addEventListener("click", () => {
    consultRole.hidden = true;
});
all("[data-ai-consult]").forEach((button) =>
    button.addEventListener("click", () => {
        needPicker.choose(5);
        consultRole.hidden = true;
        scrollToSection("#tu-van");
    }),
);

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

// Keep the FAQ answer and its Myspa illustration in sync.
const faqItems = Array.from(all("#cau-hoi .faqList > details"));
const faqImages = Array.from(all("#cau-hoi [data-faq-image]"));
faqItems.forEach((item, index) => {
    item.querySelector("summary").addEventListener("click", (event) => {
        event.preventDefault();
        faqItems.forEach((entry, entryIndex) => {
            entry.open = entryIndex === index;
        });
        faqImages.forEach((image, imageIndex) => {
            image.hidden = imageIndex !== index;
        });
    });
});

// Mở và thu gọn danh mục mô hình bằng chuyển động ngắn, giữ nguyên ngữ nghĩa details.
const modelDirectory = $(".ai27-directory");
if (modelDirectory) {
    const directorySummary = modelDirectory.querySelector("summary");
    let directoryAnimation;
    let directoryExpanded = modelDirectory.open;

    directorySummary.addEventListener("click", (event) => {
        event.preventDefault();
        const nextOpen = !directoryExpanded;
        directoryExpanded = nextOpen;
        const startHeight = modelDirectory.getBoundingClientRect().height;
        directoryAnimation?.cancel();
        modelDirectory.style.height = "";

        if (reduceMotion.matches || !modelDirectory.animate) {
            modelDirectory.open = nextOpen;
            modelDirectory.style.overflow = "";
            directoryAnimation = undefined;
            return;
        }

        if (nextOpen) modelDirectory.open = true;
        const endHeight = nextOpen
            ? modelDirectory.getBoundingClientRect().height
            : directorySummary.getBoundingClientRect().height;
        modelDirectory.style.height = `${startHeight}px`;
        modelDirectory.style.overflow = "hidden";
        directoryAnimation = modelDirectory.animate(
            { height: [`${startHeight}px`, `${endHeight}px`] },
            { duration: 300, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        );
        directoryAnimation.onfinish = () => {
            modelDirectory.open = nextOpen;
            modelDirectory.style.height = "";
            modelDirectory.style.overflow = "";
            directoryAnimation = undefined;
        };
    });
}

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
        showProduct(button.dataset.industry, button.dataset.task);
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
    $("#draftNeed").textContent = need.startsWith("AI Agent")
        ? need
        : need.toLowerCase();
    const role = $("#draftRole");
    role.hidden = consultRole.hidden || $("#need").selectedIndex !== 5;
    role.textContent = role.hidden
        ? ""
        : "Vai trò AI tôi muốn tìm hiểu: " +
          consultRole.querySelector("span").textContent +
          ". ";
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
