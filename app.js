(() => {
  // 1. 4-Step Usage Guide
  const steps = [
    {
      badge: "1단계",
      heading: "전년도 지급명세서 불러오기 및 예상 총급여·기납부세액 입력",
      description: "전년도 지급명세서를 불러와 예상 총급여와 기납부세액을 입력한다."
    },
    {
      badge: "2단계",
      heading: "1~9월 카드 실적 확인 및 10~12월 예상 소비액 입력",
      description: "1~9월 카드 실적을 확인하고 10~12월 예상 소비액을 입력한다."
    },
    {
      badge: "3단계",
      heading: "예상 공제액 수정",
      description: "주택자금, 보험료, 의료비, 교육비 등 예상 공제액을 수정한다."
    },
    {
      badge: "4단계",
      heading: "예상세액 및 최근 3년간 추이 확인",
      description: "예상세액 및 최근 3년간 공제액과 세액 추이를 살핀다."
    }
  ];

  let currentStep = 0;
  const stepTabs = document.querySelectorAll(".step-tab");
  const stepBadge = document.getElementById("step-badge");
  const stepHeading = document.getElementById("step-heading");
  const stepDesc = document.getElementById("step-description");
  const prevStepBtn = document.getElementById("prev-step");
  const nextStepBtn = document.getElementById("next-step");
  const stepProgressText = document.getElementById("step-progress-text");

  function renderStep(index) {
    currentStep = Math.max(0, Math.min(steps.length - 1, index));
    const item = steps[currentStep];
    stepBadge.textContent = item.badge;
    stepHeading.textContent = item.heading;
    stepDesc.textContent = item.description;
    stepProgressText.textContent = `${currentStep + 1} / ${steps.length}`;
    prevStepBtn.disabled = currentStep === 0;
    nextStepBtn.disabled = currentStep === steps.length - 1;

    stepTabs.forEach((tab, idx) => {
      const isActive = idx === currentStep;
      tab.classList.toggle("active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
    });
  }

  stepTabs.forEach((tab) => {
    tab.addEventListener("click", () => renderStep(Number(tab.dataset.step)));
  });
  prevStepBtn.addEventListener("click", () => renderStep(currentStep - 1));
  nextStepBtn.addEventListener("click", () => renderStep(currentStep + 1));

  // 2. Deduction Changes Filter
  const filterBtns = document.querySelectorAll(".pill-btn");
  const changeCards = document.querySelectorAll("#changes-grid .info-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.change;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      changeCards.forEach((card) => {
        const match = target === "all" || card.dataset.category === target;
        card.classList.toggle("hidden", !match);
      });
    });
  });

  // 3. Card Income Deduction Limit Lookup
  const cardLimits = {
    under70: { base: { 0: 300, 1: 350, 2: 400 }, extra: 300 },
    over70: { base: { 0: 250, 1: 275, 2: 300 }, extra: 200 }
  };

  let selectedSalary = "under70";
  let selectedChildren = "0";

  const salaryBtns = document.querySelectorAll("[data-salary]");
  const childrenBtns = document.querySelectorAll("[data-children]");
  const baseLimitEl = document.getElementById("card-base-limit");
  const extraLimitEl = document.getElementById("card-extra-limit");

  function renderCardLimit() {
    const data = cardLimits[selectedSalary];
    baseLimitEl.textContent = data.base[selectedChildren];
    extraLimitEl.textContent = data.extra;

    document.querySelectorAll("[data-row-salary]").forEach((row) => {
      row.classList.toggle("active-row", row.dataset.rowSalary === selectedSalary);
    });
    document.querySelectorAll("[data-cell]").forEach((cell) => {
      const isBaseMatch = cell.dataset.cell === `${selectedSalary}-${selectedChildren}`;
      const isExtraMatch = cell.dataset.cell === `${selectedSalary}-extra`;
      cell.classList.toggle("active-cell", isBaseMatch || isExtraMatch);
    });
  }

  salaryBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedSalary = btn.dataset.salary;
      salaryBtns.forEach((b) => b.classList.toggle("active", b === btn));
      renderCardLimit();
    });
  });

  childrenBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedChildren = btn.dataset.children;
      childrenBtns.forEach((b) => b.classList.toggle("active", b === btn));
      renderCardLimit();
    });
  });

  renderCardLimit();

  // 4. New Investment Savings Income Deduction Calculator
  const investInput = document.getElementById("invest-input");
  const investSlider = document.getElementById("invest-slider");
  const investDeductionEl = document.getElementById("invest-deduction");
  const investFormulaBadge = document.getElementById("invest-formula-badge");
  const investFormulaDetail = document.getElementById("invest-formula-detail");
  const presetBtns = document.querySelectorAll(".preset-btn");

  function formatNumber(num) {
    return Number(num).toLocaleString("ko-KR", { maximumFractionDigits: 1 });
  }

  function updateInvestment(rawValue) {
    let amount = Number(rawValue);
    if (Number.isNaN(amount) || amount < 0) amount = 0;
    if (amount > 10000) amount = 10000;

    investInput.value = amount;
    investSlider.value = amount;

    let deduction = 0;
    let tierKey = "tier1";
    let formulaText = "";
    let detailText = "";

    if (amount <= 3000) {
      tierKey = "tier1";
      deduction = amount * 0.4;
      formulaText = "투자액 × 40%";
      detailText = `3,000만 원 이하 구간 적용: ${formatNumber(amount)} × 40% = ${formatNumber(deduction)}만 원`;
    } else if (amount <= 5000) {
      tierKey = "tier2";
      deduction = 1200 + (amount - 3000) * 0.2;
      formulaText = "1,200 + 3,000 초과분 × 20%";
      detailText = `3,000만 원 초과 ~ 5,000만 원 이하 구간 적용: 1,200 + (${formatNumber(amount)} - 3,000) × 20% = ${formatNumber(deduction)}만 원`;
    } else if (amount <= 7000) {
      tierKey = "tier3";
      deduction = 1600 + (amount - 5000) * 0.1;
      formulaText = "1,600 + 5,000 초과분 × 10%";
      detailText = `5,000만 원 초과 ~ 7,000만 원 이하 구간 적용: 1,600 + (${formatNumber(amount)} - 5,000) × 10% = ${formatNumber(deduction)}만 원`;
    } else {
      tierKey = "tier4";
      deduction = 1800;
      formulaText = "1,800만 원 (정액)";
      detailText = "7,000만 원 초과 구간 적용: 공제액 1,800만 원";
    }

    investDeductionEl.textContent = formatNumber(deduction);
    investFormulaBadge.textContent = formulaText;
    investFormulaDetail.textContent = detailText;

    document.querySelectorAll("[data-tier]").forEach((row) => {
      row.classList.toggle("active-row", row.dataset.tier === tierKey);
    });
  }

  investInput.addEventListener("input", (e) => updateInvestment(e.target.value));
  investSlider.addEventListener("input", (e) => updateInvestment(e.target.value));
  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => updateInvestment(btn.dataset.amount));
  });

  updateInvestment(4000);

  // 5. Year-End Checklist Progress
  const checkItems = document.querySelectorAll(".check-item");
  const checkProgress = document.getElementById("check-progress");
  const checkProgressBar = document.getElementById("check-progress-bar");

  function updateChecklist() {
    const total = checkItems.length;
    let done = 0;
    checkItems.forEach((cb) => {
      const label = cb.closest("label");
      if (cb.checked) {
        done += 1;
        label.classList.add("checked");
      } else {
        label.classList.remove("checked");
      }
    });
    checkProgress.textContent = `${done} / ${total} 완료`;
    checkProgressBar.style.width = `${(done / total) * 100}%`;
  }

  checkItems.forEach((cb) => cb.addEventListener("change", updateChecklist));
  updateChecklist();
})();
