// Havolalarni faqat qo'shtirnoqlar orasiga qo'ying
const SHEET_URL = "https://script.google.com/macros/s/AKfycbx5MgFcv1FA7fnSTD96HKDhJ1Z38G1L3jiXXEaBlP0DhUyV4r3FUljutFl_Max7HoJb2Q/exec";
const TELEGRAM_URL = "https://t.me/ona_tili_Haydarov";

const title = document.getElementById("statusTitle");
const text = document.getElementById("statusText");
const retry = document.getElementById("retry");
const telegram = document.getElementById("telegram");
const photo = document.getElementById("photo");

function show(heading, message, failed) {
  title.textContent = heading;
  text.textContent = message;
  retry.hidden = !failed;
  telegram.hidden = failed || !TELEGRAM_URL;
  photo.hidden = failed;
}

async function sendFormData() {
  if (!SHEET_URL) {
    // Havola qo'yilmaguncha hech narsa yuborilmaydi
    localStorage.removeItem("formData");
    show("Sovg‘alaringiz tayyor!", "Test versiya: ma’lumotingiz yuborilmadi va saqlanmadi.", false);
    return;
  }
  const raw = localStorage.getItem("formData");
  if (raw) {
    retry.disabled = true;
    try {
      if (!SHEET_URL) throw new Error("SHEET_URL hali qo'yilmagan");
      const lead = JSON.parse(raw);
      const body = new FormData();
      body.append("sheetName", "Lead");
      body.append("Ism", lead.Ism);
      body.append("Telefon raqam", lead.TelefonRaqam);
      body.append("Royhatdan o'tgan vaqti", lead.SanaSoat);
      const response = await fetch(SHEET_URL, { method: "POST", body });
      const answer = await response.text();
      // Apps Script xato bo'lsa ham 200 qaytarishi mumkin, shuning uchun javob ichini ham tekshiramiz
      if (!response.ok || /"(result|status)"\s*:\s*"error"|"(ok|success)"\s*:\s*false/.test(answer)) {
        throw new Error(answer.slice(0, 200));
      }
      localStorage.removeItem("formData");
    } catch (error) {
      console.error("Ariza yuborilmadi:", error);
      show("Ariza yuborilmadi", "Internetni tekshiring va qayta yuboring. Yozgan ma’lumotlaringiz saqlangan.", true);
      return;
    } finally {
      retry.disabled = false;
    }
  }
  show(
    "Sovg‘alaringiz tayyor!",
    TELEGRAM_URL ? "Siz ro‘yxatdan o‘tdingiz. 7 ta sovg‘ani Telegram kanalimizdan oling." : "Siz ro‘yxatdan o‘tdingiz. Dars 6-7-mart kunlari soat 20:00 da bo‘ladi.",
    false
  );
}

if (TELEGRAM_URL) telegram.href = TELEGRAM_URL;
retry.addEventListener("click", sendFormData);
sendFormData();
