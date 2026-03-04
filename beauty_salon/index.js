// --- 1. Interactivity: Smooth Scrolling ---
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    document.querySelector(this.getAttribute("href")).scrollIntoView({
      behavior: "smooth",
    });
  });
});

// --- 2. Booking Functionality ---
const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbwpFyLoZzAoYsNsP9na66gY_5Z6c0QeQgPErcNU_QmVvTBuzeO7368SCaLp5biu5Soz/exec";
const bookingForm = document.getElementById("bookingForm");
const formMessage = document.getElementById("formMessage");
const dateInput = document.getElementById("date");
const timeSelect = document.getElementById("time");

// Visuals: CSS for disabled options
const style = document.createElement("style");
style.innerHTML = `
        option:disabled {
            color: #9ca3af !important;
            background-color: #f3f4f6;
        }
    `;
document.head.appendChild(style);

// --- SUBMIT FORM (ՈՒՂՂՎԱԾ ՏԱՐԲԵՐԱԿ) ---
bookingForm.addEventListener("submit", async function (e) {
  e.preventDefault();

  const formData = new FormData(bookingForm);
  const data = Object.fromEntries(formData.entries());

  try {
    formMessage.textContent = "Մշակվում է...";
    formMessage.style.color = "orange";

    // Օգտագործում ենք no-cors 405 սխալից խուսափելու համար
    await fetch(SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      cache: "no-cache",
      headers: {
        "Content-Type": "text/plain", // Սա կանխում է OPTIONS հարցումը
      },
      body: JSON.stringify(data),
    });

    // Քանի որ no-cors-ի դեպքում պատասխանը չենք կարող կարդալ,
    // ենթադրում ենք, որ հաջողվել է, եթե catch-ի մեջ չենք ընկել
    formMessage.textContent =
      "Շնորհակալություն: Գրանցումը հաջողությամբ կատարվեց:";
    formMessage.style.color = "green";
    bookingForm.reset();
    updateAvailableSlots(); // Թարմացնել ցուցակը
  } catch (error) {
    console.error("Booking error:", error);
    formMessage.textContent = "Սխալ տեղի ունեցավ: Փորձեք նորից:";
    formMessage.style.color = "red";
  }
});

// --- FETCH SLOTS ---
async function updateAvailableSlots() {
  const selectedDate = dateInput.value;
  const selectedService = document.getElementById("service").value;

  if (!selectedDate || !selectedService) return;

  timeSelect.innerHTML = '<option value="">Բեռնվում է...</option>';
  timeSelect.disabled = true;

  try {
    const response = await fetch(SCRIPT_URL);
    const bookings = await response.json();

    const businessHours = [
      "09:00",
      "10:00",
      "11:00",
      "12:00",
      "13:00",
      "14:00",
      "15:00",
      "16:00",
      "17:00",
      "18:00",
    ];

    const formatTime = (t) => {
      if (!t) return "";
      // Սա կվերցնի թե՛ "9:00", թե՛ "09:00" ու կդարձնի ստանդարտ "09:00"
      let parts = t.trim().split(":");
      let h = parts[0].length === 1 ? "0" + parts[0] : parts[0];
      return `${h}:00`;
    };

    const occupiedSlots = bookings
      .filter(
        (b) =>
          String(b.date).trim() === selectedDate &&
          String(b.service).trim() === selectedService,
      )
      .map((b) => formatTime(String(b.time).trim()));

    timeSelect.innerHTML =
      '<option value="" disabled selected>Ընտրեք ժամը</option>';

    businessHours.forEach((time) => {
      const isTaken = occupiedSlots.includes(time);
      const option = document.createElement("option");
      option.value = time;
      option.textContent = isTaken ? `${time} (Զբաղված է)` : time;
      if (isTaken) option.disabled = true;
      timeSelect.appendChild(option);
    });

    timeSelect.disabled = false;
  } catch (error) {
    console.error("Error:", error);
    timeSelect.innerHTML =
      '<option value="">Սխալ՝ տվյալների բեռնման ժամանակ</option>';
  }
}

dateInput.addEventListener("change", updateAvailableSlots);
document
  .getElementById("service")
  .addEventListener("change", updateAvailableSlots);

const today = new Date().toISOString().split("T")[0];
dateInput.setAttribute("min", today);

// Mobile menu toggle
const mobileMenuButton = document.getElementById("mobileMenuButton");
const mobileMenu = document.getElementById("mobileMenu");
const closeMobileMenu = document.getElementById("closeMobileMenu");

if (mobileMenuButton && mobileMenu && closeMobileMenu) {
  mobileMenuButton.addEventListener("click", () =>
    mobileMenu.classList.remove("hidden"),
  );
  closeMobileMenu.addEventListener("click", () =>
    mobileMenu.classList.add("hidden"),
  );
}
