/********** مسح بيانات اليوم السابق **********/
let todayStr = new Date().toLocaleDateString("ar-EG");
let savedDate = localStorage.getItem("lastDate");
if (savedDate !== todayStr) {
  localStorage.removeItem("dailyPrep");
  localStorage.setItem("lastDate", todayStr);
}

/********** بيانات المعلمين والأيام **********/
const teachers = [
  "أ. مهند صلوي",
  "أ. إياد بشكور",
  "أ. جبران مخرش",
  "أ. محمد فقيهي",
  "أ. احمد زولي",
  "أ. وائل ابراهيم",
  "أ. عبدالرحمن أحمد",
  "أ. محمد أحمد",
  "أ. فيصل المالكي",
  "أ. احمد فوده",
  "أ. مصطفى حسن",
  "أ. محمد عليه",
  "أ. عطية جابر",
  "أ. محمد حكمي",
  "أ. حسين مرعي",
  "أ. يوسف أحمد",
  "أ. احمد شراحلي",
  "أ. احمد خرمي",
  "أ. ماضي حكمي",
  "أ. حسين سوادي",
  "أ. رامي عطين",
  "أ. مشبب الشهراني",
  "أ. محمد السعيدي",
  "أ. عبدالعزيز ابوجره",
  "أ. محمد حمدي",
  "أ. حذيفه عبدالله",
  "أ. احمد مدخلي",
  "أ. معاذ القيفي",
  "أ. علي مرشدي",
  "أ. عبدالوهاب زبير"
];

const days = ["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];

/********** إنشاء تواريخ الأسبوع الحالي بدءًا من اليوم **********/
function getWeekDates() {
  const list = [];
  const today = new Date();
  for (let i=0; i<7; i++) {
    const d = new Date();
    d.setDate(today.getDate() + i);
    const dayName = days[d.getDay()];
    const dateStr = d.toLocaleDateString("ar-EG");
    list.push({text: `${dayName} - ${dateStr}`, isToday: i === 0});
  }
  return list;
}

/********** حفظ الجدول **********/
function saveTable() {
  const rows = [];
  document.querySelectorAll("#tbody tr").forEach(tr => {
    const row = [];
    tr.querySelectorAll("td").forEach(td => {
      if (td.querySelector("input,select")) {
        const el = td.querySelector("input,select");
        row.push(el.value);
      } else {
        row.push(td.innerText.trim());
      }
    });
    rows.push(row);
  });
  localStorage.setItem("dailyPrep", JSON.stringify(rows));
}

/********** تحميل بيانات الجدول **********/
function loadTable() {
  return JSON.parse(localStorage.getItem("dailyPrep") || "[]");
}

/********** بناء الجدول **********/
function buildTable() {
  const tbody = document.getElementById("tbody");
  tbody.innerHTML = "";
  const dates = getWeekDates();
  const savedData = loadTable();

  for (let i=1; i<=8; i++) {
    const tr = document.createElement("tr");

    // اسم المعلم
    const tdTeacher = document.createElement("td");
    const inputTeacher = document.createElement("input");
    inputTeacher.setAttribute("list","teachers");
    tdTeacher.appendChild(inputTeacher);
    tr.appendChild(tdTeacher);

    // datalist للمعلمين (مرة واحدة)
    if (!document.getElementById("teachers")) {
      const datalist = document.createElement("datalist");
      datalist.id = "teachers";
      teachers.forEach(t => {
        const opt = document.createElement("option");
        opt.value = t;
        datalist.appendChild(opt);
      });
      document.body.appendChild(datalist);
    }

    // التاريخ
    const tdDate = document.createElement("td");
    const selDate = document.createElement("select");
    dates.forEach(d => {
      const opt = document.createElement("option");
      opt.textContent = d.text;
      if (d.isToday) opt.selected = true;
      selDate.appendChild(opt);
    });
    tdDate.appendChild(selDate);
    tr.appendChild(tdDate);

    // رقم الحصة
    const tdPeriod = document.createElement("td");
    tdPeriod.textContent = i;
    tr.appendChild(tdPeriod);

    // الصف (ثابت "رابع أ")
    const tdClassFixed = document.createElement("td");
    tdClassFixed.textContent = "خامس أ"; // ثابت حسب طلبك
    tdClassFixed.setAttribute("data-fixed-class", "true");
    tr.appendChild(tdClassFixed);

    // باقي الأعمدة قابلة للتحرير
    for (let j=0; j<5; j++) {
      const td = document.createElement("td");
      td.contentEditable = "true";
      tr.appendChild(td);
    }

    tbody.appendChild(tr);
  }

  // تحميل المحفوظ إن وجد
  const rows = document.querySelectorAll("#tbody tr");
  if (savedData.length) {
    rows.forEach((tr, rIndex) => {
      if (savedData[rIndex]) {
        tr.querySelectorAll("td").forEach((td, cIndex) => {
          if (td.hasAttribute("data-fixed-class")) {
            td.textContent = "رابع أ"; // يظل ثابتًا بغض النظر عن البيانات المحفوظة
            return;
          }
          if (td.querySelector("input,select")) {
            td.querySelector("input,select").value = savedData[rIndex][cIndex] || "";
          } else {
            // لا نسمح بكتابة شيء مكان "رابع أ" في العمود الثابت
            if (cIndex !== 3) td.innerText = savedData[rIndex][cIndex] || "";
          }
        });
      }
    });
  }

  // أي تغيير ⇒ حفظ
  document.querySelectorAll("#tbody input, #tbody select, #tbody td[contenteditable]").forEach(el=>{
    el.addEventListener("input", saveTable);
  });
}

/********** جدولة تحديث التواريخ يوميًا **********/
function scheduleUpdate(){
  const now = new Date();
  const millisTillMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()+1, 0,0,0,0) - now;
  setTimeout(function(){
    buildTable();
    scheduleUpdate();
  }, millisTillMidnight);
}

/********** منطق بطاقات المراحل **********/
function initStagePicker(){
  // فتح/إغلاق القوائم
  document.querySelectorAll(".stage-box .stage-btn").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const box = btn.closest(".stage-box");
      const alreadyOpen = box.classList.contains("open");
      document.querySelectorAll(".stage-box").forEach(b=>b.classList.remove("open"));
      if (!alreadyOpen) box.classList.add("open");
    });
  });

  // اختيار شعبة (أ/ب/ج/د)
  document.querySelectorAll(".class-btn").forEach(b=>{
    b.addEventListener("click", ()=>{
      const stage = b.closest(".stage-box").dataset.stage;
      const grade = b.dataset.grade;
      const cls = b.dataset.class;

      // حفظ الاختيار للمستخدم (اختياري للاطلاع فقط)
      const selection = { stage, grade, class: cls, time: Date.now() };
      localStorage.setItem("stageSelection", JSON.stringify(selection));
      updateSelectionSummary();

      // إغلاق القوائم بعد الاختيار
      document.querySelectorAll(".stage-box").forEach(box=>box.classList.remove("open"));

      // ملاحظة: عمود الصف داخل الجدول ثابت "رابع أ" حسب طلبك،
      // لذا لا نغيّر محتوى الجدول بناءً على هذا الاختيار.
      // إذا رغبت لاحقًا ربط الاختيار بالجدول، أستطيع تفعيل ذلك بسهولة.
    });
  });

  updateSelectionSummary();
}

function updateSelectionSummary(){
  const el = document.getElementById("selectionSummary");
  const sel = JSON.parse(localStorage.getItem("stageSelection") || "null");
  if (sel) {
    el.textContent = `اختيارك: ${sel.stage} → ${sel.grade} → شعبة (${sel.class})`;
  } else {
    el.textContent = "لم يتم اختيار مرحلة/صف بعد.";
  }
}

/********** تشغيل **********/
buildTable();
scheduleUpdate();
initStagePicker();
