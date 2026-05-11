class Runline {
  constructor(container, strings, divider = " | ", classNameText = "") {
    this.container = container;
    this.strings = strings;

    this.stringElement = document.createElement("span");

    this.stringElement.textContent = strings
      .join(divider)
      .concat(divider)
      .concat(strings.join(divider));

    this.stringElement.classList.add("runline-text");

    if (classNameText) {
      this.stringElement.classList.add(classNameText);
    }
  }

  run() {
    this.container.innerHTML = "";
    this.container.appendChild(this.stringElement);
  }
}

class Slider {
  constructor({
    container,
    counterContainers,
    slides,
    leftControl,
    rightControl,
    gap,
    panelView = "counter",
    autoslide = true,
  }) {
    this.panelView = panelView;
    this.container = container;
    this.counterContainers = counterContainers;
    this.leftControl = leftControl;
    this.rightControl = rightControl;
    this.slides = [...slides];
    this.slidesCount = slides.length;
    this.currentSlide = 0;
    this.gap = gap;
    this.autoslide = autoslide;
  }

  init() {
    this.wrapper = document.createElement("div");

    this.wrapper.style.display = "flex";
    this.wrapper.style.gap = `${this.gap}px`;
    this.wrapper.style.transition = "all 0.3s ease";

    this.container.appendChild(this.wrapper);
    this.slides.forEach((slide) => {
      this.wrapper.appendChild(slide);
    });

    if (this.panelView === "counter") {
      const { slideNumberElements, updateSlidesCount } = appendNumberCounter({
        containers: this.counterContainers,
        totalSlides: this.slidesCount,
      });

      this.slideNumberElements = slideNumberElements;
      this.updateSlidesCount = updateSlidesCount;
    } else if (this.panelView === "dots") {
      const { dots, activateDot, deactivateDot } = appendDotsCounter({
        container: this.counterContainers,
        slidesCount: this.slidesCount,
      });

      this.dots = dots;
      this.activateDot = activateDot;
      this.deactivateDot = deactivateDot;
    }

    if (Array.isArray(this.leftControl)) {
      this.leftControl.forEach((control) => {
        control.addEventListener("click", () => this.prevSlide());
      });
    } else {
      this.leftControl.addEventListener("click", () => this.prevSlide());
    }

    if (Array.isArray(this.rightControl)) {
      this.rightControl.forEach((control) => {
        control.addEventListener("click", () => this.nextSlide());
      });
    } else {
      this.rightControl.addEventListener("click", () => this.nextSlide());
    }

    this.container.addEventListener("touchstart", (event) => {
      this.touchStartX = event.touches[0].clientX;
    });

    this.container.addEventListener("touchend", (event) => {
      if (this.touchStartX - event.changedTouches[0].clientX > 50) {
        this.nextSlide();
      } else if (this.touchStartX - event.changedTouches[0].clientX < -50) {
        this.prevSlide();
      }
    });

    if (this.autoslide) {
      this.container.addEventListener("mouseenter", () => {
        clearInterval(this.interval);
      });

      this.container.addEventListener("mouseleave", () => {
        this.startAutoslide();
      });

      this.startAutoslide();
    }

    this.update();
  }

  startAutoslide() {
    clearInterval(this.interval);

    this.interval = setInterval(() => {
      this.nextSlide();
    }, 4000);
  }

  nextSlide() {
    this.wrapper.style.transition = "transform 0.3s ease";

    const slideWidth = this.slides[0].offsetWidth + this.gap;

    this.wrapper.style.transform = `translateX(-${slideWidth}px)`;

    setTimeout(() => {
      this.wrapper.style.transition = "none";

      const firstSlide = this.wrapper.firstElementChild;

      this.wrapper.appendChild(firstSlide);

      this.wrapper.style.transform = "translateX(0)";

      this.currentSlide++;

      if (this.currentSlide >= this.slidesCount) {
        this.currentSlide = 0;
      }

      this.update();
    }, 300);
  }

  prevSlide() {
    this.wrapper.style.transition = "none";

    const lastSlide = this.wrapper.lastElementChild;

    this.wrapper.prepend(lastSlide);

    const slideWidth = this.slides[0].offsetWidth + this.gap;

    this.wrapper.style.transform = `translateX(-${slideWidth}px)`;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        this.wrapper.style.transition = "transform 0.3s ease";
        this.wrapper.style.transform = "translateX(0)";
      });
    });

    this.currentSlide--;

    if (this.currentSlide < 0) {
      this.currentSlide = this.slidesCount - 1;
    }

    this.update();
  }

  update() {
    if (this.panelView === "counter") {
      if (Array.isArray(this.slideNumberElements)) {
        this.slideNumberElements.forEach((element) => {
          element.textContent = this.currentSlide + 1;
        });
      }
    } else if (this.panelView === "dots") {
      this.slides.forEach((_, index) => {
        this.deactivateDot(index);
      });

      this.activateDot(this.currentSlide);
    }
  }
}

function appendNumberCounter({ containers, totalSlides }) {
  const counterElement = document.createElement("div");

  const slideNumber = document.createElement("span");
  const divider = document.createElement("span");
  const slidesCountElement = document.createElement("span");

  slideNumber.textContent = "1";
  divider.textContent = " / ";
  slidesCountElement.textContent = totalSlides;

  counterElement.classList.add("slider-counter");

  slideNumber.classList.add("slider-slide-counter-current");

  counterElement.appendChild(slideNumber);
  counterElement.appendChild(divider);
  counterElement.appendChild(slidesCountElement);

  const slideNumberElements = [];

  if (Array.isArray(containers)) {
    containers.forEach((element) => {
      const elemClone = counterElement.cloneNode(true);

      element.appendChild(elemClone);

      slideNumberElements.push(elemClone.childNodes[0]);
    });
  } else {
    containers.appendChild(counterElement);
    slideNumberElements.push(counterElement.childNodes[0]);
  }

  const updateSlidesCount = (newTotalSlides) => {
    if (Array.isArray(containers)) {
      containers.forEach((element) => {
        element.firstChild.childNodes[2].textContent = newTotalSlides;
      });
    } else {
      containers.firstChild.childNodes[2].textContent = newTotalSlides;
    }
  };

  return {
    slideNumberElements,
    slidesCountElement,
    updateSlidesCount,
  };
}

function appendDotsCounter({ container, slidesCount }) {
  const dots = document.createElement("div");

  const dotElement = document.createElement("div");

  dotElement.classList.add("slider-dot-counter");

  for (let i = 0; i < slidesCount; i++) {
    const dot = dotElement.cloneNode();

    if (i === 0) {
      dot.classList.add("slider-dot-counter_active");
    }

    dots.appendChild(dot);
  }

  container.appendChild(dots);

  return {
    dots: dots.children,

    activateDot: (index) => {
      dots.children[index].classList.add("slider-dot-counter_active");
    },

    deactivateDot: (index) => {
      dots.children[index].classList.remove("slider-dot-counter_active");
    },
  };
}

window.addEventListener("DOMContentLoaded", () => {
  // ------------------- HEADER RUNLINE -------------------

  const headerStrings = [
    "Дело помощи утопающим — дело рук самих утопающих!",
    "Шахматы двигают вперед не только культуру, но и экономику!",
    "Лед тронулся, господа присяжные заседатели!",
  ];

  const headerRunline = document.getElementById("headerRunline");

  new Runline(
    headerRunline,
    headerStrings,
    " • ",
    "header__runline-text",
  ).run();

  // ------------------- MAIN RUNLINE -------------------

  const mainStrings = [
    "Дело помощи утопающим — дело рук самих утопающих!",
    "Шахматы двигают вперед не только культуру, но и экономику!",
    "Лед тронулся, господа присяжные заседатели!",
  ];

  const mainRunline = document.getElementById("mainRunline");

  new Runline(mainRunline, mainStrings, " • ", "main__runline-text").run();

  // ------------------- PARTICIPANTS SLIDER -------------------

  const participantsSliderContainer =
    document.getElementById("sliderContainer");

  const participantsSlides = document.querySelectorAll(
    ".tournament-participants__slide",
  );

  const participantsSliderLeftControl =
    document.getElementById("sliderLeftControl");

  const participantsSliderRightControl =
    document.getElementById("sliderRightControl");

  const participantsSliderLeftControlMobile = document.getElementById(
    "sliderLeftControlMobile",
  );

  const participantsSliderRightControlMobile = document.getElementById(
    "sliderRightControlMobile",
  );

  const participantsCounter = document.getElementById(
    "tournamentParticipantsSliderCounter",
  );

  const participantsCounterMobile = document.getElementById(
    "tournamentParticipantsSliderCounterMobile",
  );

  new Slider({
    container: participantsSliderContainer,

    slides: participantsSlides,

    leftControl: [
      participantsSliderLeftControl,
      participantsSliderLeftControlMobile,
    ],

    rightControl: [
      participantsSliderRightControl,
      participantsSliderRightControlMobile,
    ],

    counterContainers: [participantsCounterMobile, participantsCounter],

    panelView: "counter",

    gap: 20,
  }).init();

  // ------------------- STAGES SLIDER -------------------

  const stagesSliderContainer = document.getElementById(
    "transformationStagesSliderMobile",
  );

  const stagesSlides = document.querySelectorAll(
    ".transformation-stages__item_mobile",
  );

  const stagesSliderLeftControl = document.getElementById(
    "transformationStagesSliderLeftControl",
  );

  const stagesSliderRightControl = document.getElementById(
    "transformationStagesSliderRightControl",
  );

  const stagesControlPanelContainer = document.querySelector(
    ".transformation-stages__slider-counter",
  );

  new Slider({
    container: stagesSliderContainer,

    leftControl: stagesSliderLeftControl,

    rightControl: stagesSliderRightControl,

    counterContainers: stagesControlPanelContainer,

    slides: stagesSlides,

    gap: 20,

    panelView: "dots",

    autoslide: false,
  }).init();
});
