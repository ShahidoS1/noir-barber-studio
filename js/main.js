"use strict";

const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");
const menu = document.querySelector("#site-menu");
const desktopNav = window.matchMedia("(min-width: 960px)");

// Модальное окно с кастомными выпадающими списками
const modal = document.createElement("div");
modal.className = "modal";
modal.innerHTML = `
  <div class="modal-content">
    <button class="modal-close" type="button" aria-label="Закрыть">×</button>
    <h2>Записаться онлайн</h2>
    <form class="modal-form">
      <div class="custom-select" data-name="service">
        <input type="hidden" name="service" required>
        <button type="button" class="custom-select-trigger" data-placeholder="Выберите услугу">
          <span>Выберите услугу</span>
        </button>
        <ul class="custom-select-options">
          <li data-value="Классическая стрижка">Классическая стрижка · 3 500 ₽</li>
          <li data-value="Модельная стрижка">Модельная стрижка · 4 500 ₽</li>
          <li data-value="Укладка">Укладка · 1 200 ₽</li>
          <li data-value="Королевское бритьё">Королевское бритьё · 3 000 ₽</li>
          <li data-value="Оформление бороды">Оформление бороды · 2 500 ₽</li>
          <li data-value="Камуфляж седины">Камуфляж седины · 2 000 ₽</li>
          <li data-value="Стрижка + борода">Стрижка + борода · 5 200 ₽</li>
        </ul>
      </div>

      <div class="custom-select" data-name="master">
        <input type="hidden" name="master" required>
        <button type="button" class="custom-select-trigger" data-placeholder="Выберите мастера">
          <span>Выберите мастера</span>
        </button>
        <ul class="custom-select-options">
          <li data-value="Олег">Олег · Классические стрижки</li>
          <li data-value="Иван">Иван · Модельные стрижки и фейд</li>
          <li data-value="Дмитрий">Дмитрий · Бритьё и оформление бороды</li>
        </ul>
      </div>

      <input type="text" name="name" placeholder="Ваше имя" required>
      <input type="tel" name="phone" placeholder="Телефон" required>
      <button type="submit" class="modal-submit">Подтвердить запись</button>
    </form>
    <div class="modal-success" hidden>
      <p class="modal-success-title">Заявка принята</p>
      <p class="modal-success-text">Администратор свяжется с вами в течение 10 минут для подтверждения времени визита.</p>
    </div>
  </div>
`;
document.body.appendChild(modal);

const modalClose = modal.querySelector(".modal-close");
const modalForm = modal.querySelector(".modal-form");
const modalSuccess = modal.querySelector(".modal-success");

// Логика кастомных селектов
const customSelects = modal.querySelectorAll(".custom-select");

const setCustomSelectValue = (selectEl, value) => {
  const hiddenInput = selectEl.querySelector("input[type='hidden']");
  const trigger = selectEl.querySelector(".custom-select-trigger");
  const triggerText = trigger.querySelector("span");
  const options = selectEl.querySelectorAll(".custom-select-options li");

  let matchedOption = null;
  options.forEach((opt) => {
    const isMatch = value && opt.dataset.value.toLowerCase() === value.trim().toLowerCase();
    opt.classList.toggle("is-selected", Boolean(isMatch));
    if (isMatch) matchedOption = opt;
  });

  if (matchedOption) {
    hiddenInput.value = matchedOption.dataset.value;
    triggerText.textContent = matchedOption.textContent;
    trigger.classList.add("has-value");
  } else {
    hiddenInput.value = "";
    triggerText.textContent = trigger.dataset.placeholder;
    trigger.classList.remove("has-value");
  }
};

customSelects.forEach((selectEl) => {
  const trigger = selectEl.querySelector(".custom-select-trigger");
  const options = selectEl.querySelectorAll(".custom-select-options li");

  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = selectEl.classList.contains("is-open");
    customSelects.forEach((s) => s.classList.remove("is-open"));
    if (!isOpen) selectEl.classList.add("is-open");
  });

  options.forEach((opt) => {
    opt.addEventListener("click", () => {
      setCustomSelectValue(selectEl, opt.dataset.value);
      selectEl.classList.remove("is-open");
    });
  });
});

// Закрытие списков при клике вне них
modal.addEventListener("click", (e) => {
  if (!e.target.closest(".custom-select")) {
    customSelects.forEach((s) => s.classList.remove("is-open"));
  }
  if (e.target === modal) {
    closeModal();
  }
});

// Открытие и закрытие модального окна
const openModal = (masterName = null) => {
  modalForm.hidden = false;
  modalSuccess.hidden = true;
  modalForm.reset();

  const serviceSelect = modal.querySelector(".custom-select[data-name='service']");
  const masterSelect = modal.querySelector(".custom-select[data-name='master']");

  setCustomSelectValue(serviceSelect, null);
  setCustomSelectValue(masterSelect, masterName);

  modal.style.display = "flex";
  document.body.classList.add("is-locked");
};

const closeModal = () => {
  modal.style.display = "none";
  document.body.classList.remove("is-locked");
  customSelects.forEach((s) => s.classList.remove("is-open"));
};

// Клик по любой кнопке записи на странице
document.querySelectorAll("a, button").forEach((btn) => {
  if (btn.closest(".modal")) return;
  if (btn.textContent.includes("Записаться")) {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      // Ищем имя мастера в родительском блоке карточки (независимо от названия класса обёртки)
      const card = btn.parentElement;
      const masterNameEl = card ? card.querySelector(".master-name") : null;
      const masterName = masterNameEl ? masterNameEl.textContent.trim() : null;
      openModal(masterName);
    });
  }
});

modalClose.addEventListener("click", closeModal);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal.style.display === "flex") {
    closeModal();
  }
});

modalForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const serviceVal = modalForm.querySelector("input[name='service']").value;
  const masterVal = modalForm.querySelector("input[name='master']").value;
  if (!serviceVal || !masterVal) {
    // Подсветим незаполненный список
    customSelects.forEach((s) => {
      if (!s.querySelector("input").value) {
        s.querySelector(".custom-select-trigger").style.borderColor = "var(--color-brass)";
      }
    });
    return;
  }
  modalForm.hidden = true;
  modalSuccess.hidden = false;
});

// Навигация
if (header && toggle && menu) {
  const setOpen = (open) => {
    header.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Закрыть" : "Меню";
  };

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setOpen(false);
    }
  });

  desktopNav.addEventListener("change", (event) => {
    if (event.matches) {
      setOpen(false);
    }
  });
}
