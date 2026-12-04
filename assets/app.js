'use strict';

// ============================================================================
// Configuration & Reference Data
// ============================================================================
const firebaseConfig = {
  apiKey: "AIzaSyAYUAhY4I_QVcGvk7fFCqaAFKlhcZXSLbs",
  authDomain: "ai-smart-farm-2c987.firebaseapp.com",
  projectId: "ai-smart-farm-2c987",
  storageBucket: "ai-smart-farm-2c987.firebasestorage.app",
  messagingSenderId: "568669163604",
  appId: "1:568669163604:web:7275a05c774f5326761dc1",
};

// Security: set this to a server endpoint you control (Google Apps Script or Vercel /api/satellite-surface).
// Do not put private service-account credentials in browser code.
const satelliteSurfaceConfig = {
  endpoint: 'https://script.google.com/macros/s/AKfycby4T5seWyAfhARkQaW9iD9AXVgC3zV-9UqsBOPBvG18fIzZSW-OGFaeWmbPycJ4fDXV/exec',
  defaultSource: 'Sentinel-2 / Landsat',
};

const RICE_V = {
  kdml105: { name: 'ขาวดอกมะลิ 105', days: 120, group: 'หอม/ข้าวขาว' },
  rd15: { name: 'กข15', days: 115, group: 'หอม/ข้าวขาว' },
  rd43: { name: 'กข43', days: 95, group: 'หอม/ข้าวขาว' },
  rd85: { name: 'กข85', days: 115, group: 'หอม/ข้าวขาว' },
  rd95: { name: 'กข95', days: 100, group: 'หอม/ข้าวขาว' },
  pathum1: { name: 'ปทุมธานี 1', days: 105, group: 'หอม/ข้าวขาว' },
  rd6: { name: 'กข6', days: 130, group: 'ข้าวเหนียว' },
  sanpatong1: { name: 'สันป่าตอง 1', days: 130, group: 'ข้าวเหนียว' },
  maejo2: { name: 'แม่โจ้ 2', days: 125, group: 'ข้าวเหนียว' },
  khaoniaoniaogu: { name: 'เขี้ยวงู', days: 130, group: 'ข้าวเหนียว' },
  rd22: { name: 'กข22', days: 130, group: 'ข้าวเหนียว' },
  riceberry: { name: 'ไรซ์เบอร์รี่', days: 130, group: 'ข้าวเพื่อสุขภาพ' },
  tubtim: { name: 'ทับทิมชุมแพ', days: 130, group: 'ข้าวเพื่อสุขภาพ' },
};

const RICE_SENSITIVITY = {
  kdml105: 'sensitive', rd15: 'sensitive', rd6: 'sensitive', khaoniaoniaogu: 'sensitive',
  rd43: 'insensitive', rd85: 'insensitive', rd95: 'insensitive', pathum1: 'insensitive',
  sanpatong1: 'insensitive', maejo2: 'insensitive', rd22: 'insensitive', riceberry: 'insensitive', tubtim: 'insensitive',
};

const VARIETY_BASE_YIELD = {
  kdml105: 550, rd15: 560, rd6: 580, khaoniaoniaogu: 550,
  rd43: 750, rd85: 850, rd95: 820, pathum1: 780,
  sanpatong1: 680, maejo2: 670, rd22: 700, riceberry: 520, tubtim: 550,
};

const KB = [
  { t: 'การคัดเลือกและเตรียมเมล็ดพันธุ์ก่อนหว่าน', c: 'วิธีทำนา', d: '<b>1. การคัดเมล็ด:</b> อาจใช้วิธีคัดเมล็ดลีบและเมล็ดเสียตามคำแนะนำของแหล่งเมล็ดพันธุ์<br><b>2. ล้างน้ำ:</b> หากใช้วิธีคัดด้วยน้ำเกลือ ต้องล้างเมล็ดด้วยน้ำสะอาดให้หมดความเค็ม<br><b>3. การแช่:</b> แช่เมล็ดในน้ำสะอาดตามระยะเวลาที่เหมาะสมกับพันธุ์และคำแนะนำของผู้ผลิตเมล็ดพันธุ์<br><b>4. การบ่ม:</b> นำเมล็ดขึ้นบ่มในที่ร่มให้มีความชื้นจนเริ่มมีตุ่มราก ก่อนนำไปหว่าน' },
  { t: 'ขั้นตอนการทำนา (วิธีทำนาแบบละเอียด)', c: 'วิธีทำนา', d: '<b>1. การเตรียมแปลง:</b> ไถเตรียมดินและปรับระดับแปลงให้เหมาะสมกับระบบน้ำและสภาพดิน<br><br><b>2. การจัดการวัชพืช:</b> สำรวจชนิดวัชพืชและระยะข้าวก่อนเลือกวิธีจัดการ หากใช้สารกำจัดวัชพืช ต้องตรวจสอบทะเบียน ฉลาก อัตราใช้ และข้อจำกัดของผลิตภัณฑ์ให้ตรงกับพื้นที่และระยะข้าว<br><br><b>3. การใส่ปุ๋ย:</b><br>- <b>ระยะกล้า:</b> พิจารณาปุ๋ยรองพื้นตามผลวิเคราะห์ดินและคำแนะนำในพื้นที่<br>- <b>ระยะแตกกอ:</b> ประเมินความสมบูรณ์ของต้นข้าวและความต้องการไนโตรเจน<br>- <b>ระยะตั้งท้อง/รับรวง:</b> วางแผนธาตุอาหารให้เหมาะกับพันธุ์และสภาพดิน ไม่ใส่เกินความจำเป็น<br><br><b>4. การป้องกันโรค:</b> ตรวจแปลงสม่ำเสมอ หากพบอาการผิดปกติ ให้ยืนยันสาเหตุและเลือกวิธีจัดการที่ได้รับคำแนะนำ<br><br><b>5. การเก็บเกี่ยว:</b> ประเมินความสุกแก่ ความชื้น และความพร้อมของรถเกี่ยว พร้อมจัดการน้ำตามสภาพแปลง' },
  { t: '2,4-D / MCPA (คุม-ฆ่าใบกว้าง)', c: 'ยากำจัดวัชพืช', d: 'สารกลุ่มนี้ใช้จัดการวัชพืชบางชนิดตามฉลากและทะเบียนผลิตภัณฑ์เท่านั้น ต้องตรวจชนิดวัชพืช ระยะข้าว อัตราใช้ วิธีพ่น และข้อห้ามก่อนใช้งาน ระวังละอองฟุ้งไปยังพืชข้างเคียง การใช้โดรนต้องเป็นไปตามฉลากและข้อกำหนดที่เกี่ยวข้อง' },
  { t: 'ไอโซโพรไทโอเลน (Isoprothiolane)', c: 'ยาป้องกันโรค/แมลง', d: 'เป็นสารที่ใช้กับโรคบางชนิดในข้าวตามทะเบียนผลิตภัณฑ์ ต้องวินิจฉัยโรคให้ถูกต้องก่อนใช้และทำตามฉลาก ไม่ควรพ่นทันทีโดยอาศัยอาการที่ยังไม่แน่ชัด' },
  { t: 'ปุ๋ย 16-20-0 (รองพื้น)', c: 'ปุ๋ย', d: 'เป็นปุ๋ยที่มีฟอสฟอรัสค่อนข้างสูง ใช้หรือไม่และใช้อัตราเท่าใดขึ้นกับผลวิเคราะห์ดิน วิธีปลูก และคำแนะนำของเจ้าหน้าที่เกษตร' },
  { t: 'ปุ๋ย 46-0-0 (ยูเรีย)', c: 'ปุ๋ย', d: 'เป็นปุ๋ยไนโตรเจนเข้มข้น ใช้ให้เหมาะกับระยะข้าวและสภาพแปลง การใส่มากเกินไปอาจทำให้ต้นข้าวอ่อนแอและเพิ่มความเสี่ยงต่อโรคหรือการล้ม' },
  { t: 'ปุ๋ย 15-5-25 (รับรวง)', c: 'ปุ๋ย', d: 'มีโพแทสเซียมในสัดส่วนสูงกว่าปุ๋ยบางสูตร อัตราและช่วงใช้ควรพิจารณาตามสภาพดิน พันธุ์ข้าว และคำแนะนำทางวิชาการ ไม่ใช่สูตรเดียวที่เหมาะกับทุกแปลง' },
  { t: 'การจัดการน้ำแบบเปียกสลับแห้ง', c: 'วิธีทำนา', d: 'ติดตามระดับน้ำและความชื้นดินอย่างสม่ำเสมอ หลีกเลี่ยงการขาดน้ำในระยะสำคัญ เช่น ตั้งท้องและออกดอก และปรับแผนตามชนิดดิน แหล่งน้ำ และสภาพอากาศ' },
  { t: 'แนวทางใส่ปุ๋ยตามดินและความไวต่อช่วงแสง', c: 'ปุ๋ย', d: 'อัตราปุ๋ยเป็นแนวทาง ไม่ใช่สูตรตายตัว: กรมการข้าวแยกอัตราตามชนิดดินและพันธุ์ไว/ไม่ไวต่อช่วงแสง โดยทั่วไปใส่ครั้งแรกหลังข้าวงอกประมาณ 20–30 วัน และครั้งถัดไปที่ระยะกำเนิดช่อดอก (ก่อนออกดอกราว 25–30 วัน) เลือกเพียงหนึ่งสูตรต่อรอบ และใช้ผลวิเคราะห์ดิน/คำแนะนำในพื้นที่ประกอบ<br><a href="https://rkb.ricethailand.go.th/web/content_page.php?code=A-XHSIJK3CAP" target="_blank" rel="noopener noreferrer" class="text-emerald-700 dark:text-emerald-300 underline font-bold">อ่านแนวทางกรมการข้าวสำหรับนาหว่านข้าวแห้ง/นาหยอด</a><br><a href="https://rkb.ricethailand.go.th/web/content_page.php?code=A-9GDOOLVW6X" target="_blank" rel="noopener noreferrer" class="text-emerald-700 dark:text-emerald-300 underline font-bold">อ่านแนวทางกรมการข้าวสำหรับนาหว่านน้ำตม</a>' },
  { t: 'ยาคุมหญ้าและยาฆ่าหญ้าในนาข้าว', c: 'ยากำจัดวัชพืช', d: 'แยกชนิดวัชพืชและระยะข้าวก่อนเลือกสาร ตัวอย่างสารก่อนงอกที่พบในคำแนะนำ ได้แก่ บิวทาคลอร์ เพรททิลาคลอร์ หรืออ๊อกซาไดอะซอน; ตัวอย่างสารหลังงอกบางชนิด ได้แก่ โปรปานิล ฟีโนซาพรอป-พี-เอทิล หรือ 2,4-D แต่ใช้ได้เฉพาะผลิตภัณฑ์ที่ขึ้นทะเบียนกับข้าวและตรงชนิดวัชพืช/ระยะข้าวเท่านั้น ห้ามใช้ชื่อสารแทนการอ่านฉลาก และห้ามพ่นซ้ำอัตโนมัติ<br><a href="https://rkb.ricethailand.go.th/web/content_page.php?code=A-CIOEG8NAQE" target="_blank" rel="noopener noreferrer" class="text-emerald-700 dark:text-emerald-300 underline font-bold">อ่านคำแนะนำการจัดการวัชพืชจากองค์ความรู้เรื่องข้าว</a>' },
  { t: 'การเฝ้าระวังโรคไหม้ข้าว', c: 'ยาป้องกันโรค/แมลง', d: 'สำรวจแปลงเป็นประจำ มองหาแผลรูปตา/รูปกระสวยสีน้ำตาลและติดตามสภาพอากาศ โดยเฉพาะแปลงที่ปลูกแน่นหรือได้รับไนโตรเจนสูง ไม่พ่นสารเป็นกิจวัตรเมื่อไม่พบโรค หากสงสัยให้ยืนยันโรคและปรึกษาเจ้าหน้าที่ก่อนเลือกผลิตภัณฑ์ที่ขึ้นทะเบียนและทำตามฉลาก กรมการข้าวระบุสารตัวอย่างไว้ตามระยะข้าวและสถานการณ์โรค ไม่ใช่ให้ใช้ทุกตัวหรือใช้พร้อมกัน<br><a href="https://newwebs2.ricethailand.go.th/webmain/page.php?pid=9694" target="_blank" rel="noopener noreferrer" class="text-emerald-700 dark:text-emerald-300 underline font-bold">อ่านข้อมูลเฝ้าระวังโรคไหม้จากกรมการข้าว</a>' },
];

const GALLERY_STAGES = [
  { id: 'prep', title: 'เตรียมแปลง', icon: 'fa-tractor' },
  { id: 'seedling', title: 'กล้า/แตกกอ', icon: 'fa-seedling' },
  { id: 'booting', title: 'ตั้งท้อง/รวง', icon: 'fa-wheat-awn' },
  { id: 'harvest', title: 'เก็บเกี่ยว', icon: 'fa-boxes-stacked' },
];

const KB_CATS = ['ทั้งหมด', 'วิธีทำนา', 'ปุ๋ย', 'ยากำจัดวัชพืช', 'ยาป้องกันโรค/แมลง'];

const EXP_CATEGORIES = {
  prep: { label: 'เตรียมดิน/ไถ', icon: 'fa-tractor', color: '#d97706', bg: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' },
  seed: { label: 'เมล็ดพันธุ์', icon: 'fa-seedling', color: '#059669', bg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' },
  fert: { label: 'ปุ๋ย', icon: 'fa-flask', color: '#0284c7', bg: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300' },
  chem: { label: 'ยา/สารเคมี', icon: 'fa-spray-can', color: '#7c3aed', bg: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300' },
  water: { label: 'น้ำ/พลังงาน', icon: 'fa-droplet', color: '#2563eb', bg: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' },
  labor: { label: 'แรงงาน/เกี่ยว', icon: 'fa-people-carry-box', color: '#ea580c', bg: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300' },
  other: { label: 'อื่นๆ', icon: 'fa-receipt', color: '#64748b', bg: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300' },
};

const RICE_CALENDAR_REGIONS = {
  north: { label: 'ภาคเหนือ', wet: [7, 8, 9, 10, 11], dry: [1, 2, 3, 4, 5, 6], wetLabel: 'กรกฎาคม–พฤศจิกายน', dryLabel: 'มกราคม–มิถุนายน (เฉพาะพื้นที่มีน้ำชลประทาน)', note: 'ภาคเหนือมีทั้งนาน้ำฝน พื้นที่สูง และเขตชลประทาน วันเริ่มปลูกจริงควรยึดฝนที่ตั้งตัวและประกาศของศูนย์วิจัยข้าวในจังหวัด โดยเฉพาะพื้นที่ฝนหมดเร็ว' },
  northeast: { label: 'ภาคตะวันออกเฉียงเหนือ', wet: [7, 8, 9, 10, 11], dry: [1, 2, 3, 4, 5, 6], wetLabel: 'กรกฎาคม–พฤศจิกายน', dryLabel: 'มกราคม–มิถุนายน (เฉพาะพื้นที่มีน้ำชลประทาน)', note: 'ในนาหว่านข้าวแห้งต้องระวังฝนทิ้งช่วงและวัชพืช งานของกรมการข้าวแนะนำไม่ให้หว่านเร็วตั้งแต่เดือนเมษายนโดยไม่มีน้ำเพียงพอ และกล่าวถึงช่วงมิถุนายนถึงกลางสิงหาคมสำหรับพันธุ์ไวต่อช่วงแสงบางพันธุ์' },
  central: { label: 'ภาคกลาง', wet: [6, 7, 8, 9, 10], dry: [11, 12, 1, 2, 3, 4, 5], wetLabel: 'มิถุนายน–ตุลาคม', dryLabel: 'พฤศจิกายน–พฤษภาคม (เฉพาะเขตชลประทาน/มีน้ำเพียงพอ)', note: 'เป็นกรอบปฏิทินพื้นที่นาชลประทานโดยรวม การทำนาปรังให้ตรวจแผนจัดสรรน้ำและความพร้อมของคลองส่งน้ำก่อนเริ่มปลูก' },
  eastwest: { label: 'ภาคตะวันออก/ตะวันตก (เขตชลประทาน)', wet: [6, 7, 8, 9, 10], dry: [11, 12, 1, 2, 3, 4, 5], wetLabel: 'มิถุนายน–ตุลาคม (กรอบอ้างอิงเขตชลประทานภาคกลาง)', dryLabel: 'พฤศจิกายน–พฤษภาคม (ต้องยืนยันแผนส่งน้ำรายพื้นที่)', note: 'ใช้ปฏิทินเขตชลประทานภาคกลางเป็นกรอบกว้างเท่านั้น เพราะจังหวัดและลุ่มน้ำต่างกัน ควรตรวจประกาศส่งน้ำและคำแนะนำศูนย์วิจัยข้าวในพื้นที่' },
  southEast: { label: 'ภาคใต้ฝั่งอ่าวไทย', wet: [9, 10, 11, 12, 1, 2], dry: [4, 5, 6, 7, 8], wetLabel: 'กันยายน–กุมภาพันธ์', dryLabel: 'เมษายน–สิงหาคม (เฉพาะพื้นที่มีน้ำเพียงพอ)', note: 'ฤดูฝั่งอ่าวไทยต่างจากภาคเหนือและอีสาน ต้องวางวันหว่านตามฝนมรสุมในจังหวัดและอำเภอ ไม่ควรยกวันหว่านที่เหมาะในภาคอีสานมาใช้ตรง ๆ' },
  southWest: { label: 'ภาคใต้ฝั่งอันดามัน', wet: [7, 8, 9, 10, 11], dry: [2, 3, 4, 5, 6], wetLabel: 'กรกฎาคม–พฤศจิกายน', dryLabel: 'กุมภาพันธ์–มิถุนายน (เฉพาะพื้นที่มีน้ำเพียงพอ)', note: 'ใช้กรอบฤดูปลูกตามแนวทางภูมิภาคเป็นข้อมูลตั้งต้น และตรวจฝนเฉพาะพื้นที่ การระบายน้ำ และประกาศจากหน่วยงานเกษตรในจังหวัดก่อนวางแผน' },
};

const RICE_CALENDAR_GUIDE = {
  kdml105: { sensitivity: 'sensitive', regions: ['north', 'northeast'], note: 'ขาวดอกมะลิ 105 เป็นพันธุ์ไวต่อช่วงแสง เหมาะกับนาปีและพื้นที่อาศัยน้ำฝน โดยเฉพาะแหล่งปลูกภาคอีสาน/ภาคเหนือ ไม่ควรถือเป็นพันธุ์นาปรังทั่วไป', source: 'https://rkb.ricethailand.go.th/web/content_page.php?code=A-NK3VD7GCBE', sourceTitle: 'กรมการข้าว: ช่วงปลูกขาวดอกมะลิ 105' },
  rd15: { sensitivity: 'sensitive', regions: ['north', 'northeast'], note: 'กข15 เป็นพันธุ์ไวต่อช่วงแสง ให้ยึดฤดูนาปีและกำหนดวันหว่านตามฝน/พื้นที่ที่แนะนำสำหรับพันธุ์นี้', source: 'https://nutri.ricethailand.go.th/th/rice/6723afa27afca63cb95c56bc', sourceTitle: 'ข้อมูลพันธุ์ กข15' },
  rd43: { sensitivity: 'insensitive', regions: ['central', 'eastwest'], note: 'กข43 ไม่ไวต่อช่วงแสง อายุเก็บเกี่ยวประมาณ 95 วันเมื่อหว่านน้ำตม แหล่งข้อมูลกรมการข้าวระบุอายุสั้น ควรวางรอบปลูกย้อนจากช่วงน้ำพร้อมและช่วงเก็บเกี่ยวที่ต้องการ', source: 'https://rkb.ricethailand.go.th/web/content_page.php?code=71XYSZE1QLDZG1CTFNEA3IT415LQU', sourceTitle: 'กรมการข้าว: พันธุ์ กข43' },
  rd85: { sensitivity: 'insensitive', regions: ['north', 'central', 'eastwest'], note: 'กข85 ไม่ไวต่อช่วงแสง อายุเก็บเกี่ยวประมาณ 115–120 วันเมื่อปักดำ และมีข้อมูลแนะนำพื้นที่นาชลประทานภาคเหนือตอนล่าง/ภาคกลาง', source: 'https://rkb.ricethailand.go.th/web/content_page.php?code=A-U0S8J9FO7J', sourceTitle: 'กรมการข้าว: พันธุ์ กข85' },
  rd95: { sensitivity: 'insensitive', regions: ['north', 'central', 'eastwest'], note: 'กข95 ไม่ไวต่อช่วงแสง อายุเก็บเกี่ยวประมาณ 95–100 วันเมื่อนาหว่านน้ำตม แหล่งข้อมูลแนะนำพื้นที่นาชลประทานภาคเหนือตอนล่างและภาคกลาง', source: 'https://rkb.ricethailand.go.th/web/content_page.php?code=A-S8EUQHY4OM', sourceTitle: 'กรมการข้าว: พันธุ์ กข95' },
  pathum1: { sensitivity: 'insensitive', regions: ['central', 'eastwest'], note: 'ปทุมธานี 1 ไม่ไวต่อช่วงแสง และมีคำแนะนำในเขตชลประทานภาคกลาง ควรตรวจแผนส่งน้ำและหลีกเลี่ยงรอบที่มีความเสี่ยงจากอากาศเย็นในช่วงออกดอก', source: 'https://rkb.ricethailand.go.th/web/content_page.php?code=CXQK8Z8SSU1C4OCST4IZQ3XV4G8HA', sourceTitle: 'กรมการข้าว: พันธุ์ปทุมธานี 1' },
  rd6: { sensitivity: 'sensitive', regions: ['north', 'northeast'], note: 'กข6 เป็นข้าวเหนียวไวต่อช่วงแสง เหมาะกับนาปี ภาคเหนือ/อีสานควรกำหนดวันหว่านให้ต้นข้าวตั้งตัวตามฝนและให้ช่วงออกดอกตรงฤดูกาลของพื้นที่', source: 'https://rkb.ricethailand.go.th/sys_file/uploads/2026012310-n4wsr0uzns.pdf', sourceTitle: 'กรมการข้าว: ข้อมูลพันธุ์ กข6' },
  sanpatong1: { sensitivity: 'insensitive', regions: ['north', 'northeast'], note: 'สันป่าตอง 1 เป็นข้าวเหนียวไม่ไวต่อช่วงแสง แหล่งกรมการข้าวระบุพื้นที่นาชลประทานภาคเหนือตอนบนและภาคอีสาน และปลูกได้ตลอดปีเมื่อมีน้ำเพียงพอ', source: 'https://rkb.ricethailand.go.th/web/content_page.php?code=EYB6BBCTLJ5IMF0H4VB68K89DVH46', sourceTitle: 'กรมการข้าว: สันป่าตอง 1' },
  maejo2: { sensitivity: 'insensitive', regions: ['north'], note: 'กข-แม่โจ้ 2 เป็นข้าวเหนียวไม่ไวต่อช่วงแสง อายุเก็บเกี่ยวประมาณ 135 วัน และมีข้อมูลแนะนำพื้นที่ภาคเหนือตอนบน ปลูกต่อเนื่องได้เมื่อมีน้ำและจัดการแปลงเหมาะสม', source: 'https://rkb.ricethailand.go.th/web/content_page.php?code=IZH3KL9O63P3JAWWW4Z7M4PVNFXIU', sourceTitle: 'กรมการข้าว: กข-แม่โจ้ 2' },
  khaoniaoniaogu: { sensitivity: 'sensitive', regions: ['north'], note: 'เขี้ยวงู 8974 เป็นข้าวเหนียวไวต่อช่วงแสงและมีที่มาจากแหล่งพันธุ์ภาคเหนือ ควรอิงปฏิทินนาปีในจังหวัดปลูกและคำแนะนำศูนย์วิจัยข้าว ไม่ควรยึดวันที่จากภาคอื่น', source: 'https://rkb.ricethailand.go.th/web/content_page.php?code=TN9ZCTIDEJOMAY34HPDUAFZ0DSOBC', sourceTitle: 'กรมการข้าว: เขี้ยวงู 8974' },
  rd22: { sensitivity: 'insensitive', regions: ['north', 'northeast'], note: 'กข22 เป็นข้าวเหนียวไม่ไวต่อช่วงแสง แหล่งกรมการข้าวแนะนำพื้นที่มีชลประทาน โดยเฉพาะภาคอีสานและภาคเหนือตอนบน', source: 'https://rkb.ricethailand.go.th/web/content_page.php?code=7Z795SNVKJXY8RDO5QM1CHEFJ5PTH', sourceTitle: 'กรมการข้าว: กข22' },
  riceberry: { sensitivity: 'insensitive', regions: ['north', 'northeast'], note: 'ไรซ์เบอร์รี่ไม่ไวต่อช่วงแสง อายุเก็บเกี่ยวประมาณ 130 วัน ศูนย์วิทยาศาสตร์ข้าว ม.เกษตรศาสตร์ระบุแหล่งผลิตหลักทางเหนือ/อีสาน และอากาศเย็นสัมพันธ์กับสีเข้มของข้าวกล้อง', source: 'https://www.dna.kps.ku.ac.th/research/breeding/riceberry', sourceTitle: 'ศูนย์วิทยาศาสตร์ข้าว ม.เกษตรศาสตร์: ไรซ์เบอร์รี่' },
  tubtim: { sensitivity: 'insensitive', regions: ['northeast', 'central'], note: 'ทับทิมชุมแพ (กข69) เป็นข้าวเจ้าไม่ไวต่อช่วงแสง อายุออกดอกประมาณ 106 วันตามข้อมูลพันธุ์ที่เผยแพร่ ควรยึดพื้นที่ทดสอบ/ส่งเสริมและจัดวันปลูกให้ตรงกับน้ำและฤดูของจังหวัด', source: 'https://thaifarmer.lib.ku.ac.th/news/615e9d840f160d5665f64528', sourceTitle: 'ข้อมูลพันธุ์ทับทิมชุมแพจากแหล่งความรู้เกษตร' },
};

const RICE_CAL_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

const PH_BANDS = [
  { key: 'veryAcid', max: 4.5, label: 'เป็นกรดจัด', tone: 'rose', lime: [200, 400] },
  { key: 'acid', max: 5.5, label: 'เป็นกรด', tone: 'amber', lime: [100, 200] },
  { key: 'ok', max: 7.0001, label: 'เหมาะสมกับข้าว', tone: 'green', lime: null },
  { key: 'slightAlk', max: 8.0001, label: 'ด่างเล็กน้อย', tone: 'sky', lime: null },
  { key: 'alk', max: 99, label: 'เป็นด่าง', tone: 'rose', lime: null },
];

const NDVI_ERRORS = {
  UNAUTHENTICATED: 'กรุณาเข้าสู่ระบบใหม่ แล้วลองอีกครั้ง',
  NO_CLEAR_SENTINEL_IMAGE: 'ไม่พบภาพ Sentinel-2 ที่เมฆน้อยในช่วงวันที่นี้ ลองขยายช่วงวันที่',
  NO_SENTINEL_IMAGE: 'ไม่พบภาพ Sentinel-2 ที่เมฆน้อยในช่วงวันที่นี้ ลองขยายช่วงวันที่',
  INVALID_DATE_RANGE: 'ช่วงวันที่ไม่ถูกต้อง (ต้องไม่เกิน 90 วัน)',
  INVALID_BOUNDARY: 'ขอบแปลงต้องมี 3–200 จุด',
  INVALID_BOUNDARY_COORDINATE: 'พิกัดขอบแปลงไม่ถูกต้อง',
  EE_MAP_CREATE_FAILED: 'สร้างชั้นแผนที่จาก Earth Engine ไม่สำเร็จ',
  SATELLITE_LOOKUP_FAILED: 'ดึงข้อมูลดาวเทียมไม่สำเร็จ',
};

const LEGACY_KEY = 'smartFarmV5';
const LEGACY_MIGRATION_KEY = 'smartFarmV5_legacy_imported_uid';
const LARGE_PLOT_RAI = 1000;

// ============================================================================
// Runtime State
// ============================================================================
let activeKbCat = 'ทั้งหมด';
let activeTrxFilter = 'all';
let authMode = 'login';
let auth = null;
let db = null;
let currentUser = null;
let plotMap = null;
let mapMarkers = null;
let mapDrawLayer = null;
let streetTileLayer = null;
let satelliteTileLayer = null;
let satelliteLabelsLayer = null;
let activeMapBase = 'satellite';
let mapMode = 'pin';
let mapMeasurePoints = [];
let mapToolsCollapsed = false;
let mapContentCollapsed = false;
let mapNeedsFit = true;
let mapViewAll = false;
let saveTimer = null;
let isLoadingState = false;
let cloudReady = false;
let weatherData = null;
let weatherRequestedKey = '';
let weatherFetchBusy = false;
let satelliteSurfaceData = null;
let satelliteRequestedKey = '';
let satelliteFetchBusy = false;
let ndviLayer = null;
let ndviLayerPlotId = null;
let ndviBusy = false;
let _lastEstimatedTotalKg = 0;
let _confirmCallback = null;
let _viewingPhotoStageId = null;
let _selectedLccLevel = 3;
let ndviSeriesBusy = false;
const openStages = new Set();

function dateISO(d = new Date()) {
  const x = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return x.toISOString().slice(0, 10);
}

const defaultDate = dateISO(new Date(Date.now() - 15 * 86400000));

function createPlotDefaults() {
  return {
    id: '',
    name: '',
    rai: 0,
    ngan: 0,
    wah: 0,
    variety: 'pathum1',
    soilType: 'unknown',
    soilTest: { n: 'med', p: 'med', k: 'med' },
    sowDate: defaultDate,
    lat: null,
    lng: null,
    boundaryPoints: [],
    autoMode: true,
    tasks: {},
    customDates: {},
    wLogs: [],
    cLogs: [],
    lccLogs: [],
    scoutLogs: [],
    trxs: [],
    seasonHistory: [],
    ndviHistory: [],
    photos: {},
  };
}

function createDefaultState() {
  return { currPlot: null, theme: 'light', plots: [] };
}

let state = createDefaultState();

// ============================================================================
// Utilities & Custom Modals
// ============================================================================
function localKey() {
  return currentUser ? 'smartFarmV5_user_' + currentUser.uid : LEGACY_KEY;
}

function getP() {
  return (state.plots || []).find((p) => p.id === state.currPlot) || (state.plots || [])[0] || null;
}

function totalRai(plot = getP()) {
  return plot ? Number(plot.rai || 0) + Number(plot.ngan || 0) / 4 + Number(plot.wah || 0) / 400 : 0;
}

function isValidCoord(v) {
  return v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v));
}

function isPlotPinned(plot) {
  return Boolean(plot && isValidCoord(plot.lat) && isValidCoord(plot.lng));
}

function addD(dateStr, days) {
  const d = new Date(dateStr + 'T12:00:00');
  d.setDate(d.getDate() + days);
  return d;
}

function fmtD(d) {
  return new Date(d).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });
}

function fmtNum(v, d = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n.toLocaleString('th-TH', { maximumFractionDigits: d, minimumFractionDigits: 0 }) : '—';
}

function escapeHTML(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function showMsg(msg) {
  const t = document.getElementById('toast');
  const m = document.getElementById('toastMsg');
  if (!t || !m) return;
  m.innerText = msg;
  t.classList.remove('hidden');
  t.classList.add('flex');
  clearTimeout(showMsg._timer);
  showMsg._timer = setTimeout(() => {
    t.classList.add('hidden');
    t.classList.remove('flex');
  }, 2800);
}

function openConfirmModal({ title, message, confirmText = 'ยืนยัน', cancelText = 'ยกเลิก', danger = false, onConfirm }) {
  const modal = document.getElementById('confirmModal');
  if (!modal) {
    if (window.confirm(message)) onConfirm && onConfirm();
    return;
  }
  document.getElementById('confirmModalTitle').textContent = title || 'ยืนยันการทำรายการ';
  document.getElementById('confirmModalMessage').textContent = message || '';
  const okBtn = document.getElementById('confirmModalOk');
  const cancelBtn = document.getElementById('confirmModalCancel');
  const iconWrap = document.getElementById('confirmModalIconWrap');
  okBtn.textContent = confirmText;
  cancelBtn.textContent = cancelText;
  okBtn.className = danger
    ? 'flex-1 py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-rose-600 hover:bg-rose-700 transition'
    : 'flex-1 py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-700 transition';
  if (iconWrap) {
    iconWrap.className = danger
      ? 'w-11 h-11 rounded-2xl bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 flex items-center justify-center text-lg mx-auto mb-3'
      : 'w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-lg mx-auto mb-3';
  }
  _confirmCallback = onConfirm || null;
  modal.classList.remove('hidden');
}

function closeConfirmModal(confirmed) {
  const modal = document.getElementById('confirmModal');
  if (modal) modal.classList.add('hidden');
  const cb = _confirmCallback;
  _confirmCallback = null;
  if (confirmed && typeof cb === 'function') cb();
}

function toneBadgeClass(t) {
  return {
    green: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200',
    amber: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200',
    rose: 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-200',
    sky: 'bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-200',
    slate: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
  }[t] || 'bg-slate-100 text-slate-700';
}

// ============================================================================
// State Normalization & Cloud Sync
// ============================================================================
function normalizeState(raw) {
  const base = createDefaultState();
  if (!raw || typeof raw !== 'object') return base;
  const s = { ...base, ...raw };
  const incomingPlots = Array.isArray(s.plots) ? s.plots : [];
  s.plots = incomingPlots.map((p, i) => {
    const bps = Array.isArray(p?.boundaryPoints)
      ? p.boundaryPoints
          .map((pt) => ({ lat: Number(pt?.lat), lng: Number(pt?.lng) }))
          .filter((pt) => Number.isFinite(pt.lat) && Number.isFinite(pt.lng))
      : [];
    return {
      ...createPlotDefaults(),
      ...(p || {}),
      id: String(p?.id || ('p' + i)),
      lat: isValidCoord(p?.lat) ? Number(p.lat) : null,
      lng: isValidCoord(p?.lng) ? Number(p.lng) : null,
      tasks: p?.tasks && typeof p.tasks === 'object' ? p.tasks : {},
      customDates: p?.customDates && typeof p.customDates === 'object' ? p.customDates : {},
      wLogs: Array.isArray(p?.wLogs) ? p.wLogs : [],
      cLogs: Array.isArray(p?.cLogs) ? p.cLogs : [],
      lccLogs: Array.isArray(p?.lccLogs) ? p.lccLogs : [],
      scoutLogs: Array.isArray(p?.scoutLogs) ? p.scoutLogs : [],
      trxs: Array.isArray(p?.trxs) ? p.trxs : [],
      seasonHistory: Array.isArray(p?.seasonHistory) ? p.seasonHistory : [],
      ndviHistory: Array.isArray(p?.ndviHistory) ? p.ndviHistory : [],
      photos: p?.photos && typeof p.photos === 'object' ? p.photos : {},
      soilTest: p?.soilTest && typeof p.soilTest === 'object' ? { n: 'med', p: 'med', k: 'med', ...p.soilTest } : { n: 'med', p: 'med', k: 'med' },
      boundaryPoints: bps,
    };
  });
  if (!s.plots.length) s.currPlot = null;
  else if (!s.plots.some((p) => p.id === s.currPlot)) s.currPlot = s.plots[0].id;
  return s;
}

function readLocalState() {
  try {
    const raw = localStorage.getItem(localKey());
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    console.warn('อ่านข้อมูลในเครื่องไม่ได้', err);
    return null;
  }
}

function saveLocal() {
  try {
    localStorage.setItem(localKey(), JSON.stringify(state));
  } catch (err) {
    console.error(err);
    showMsg('พื้นที่เก็บข้อมูลในเบราว์เซอร์เต็มหรือถูกปิด');
  }
}

function cloudSafeState() {
  const copy = JSON.parse(JSON.stringify(state));
  copy.plots.forEach((p) => { p.photos = {}; });
  return copy;
}

function mergePhotosFromLocal(cloud, local) {
  if (!cloud || !local) return cloud;
  const localPlots = new Map((local.plots || []).map((p) => [p.id, p]));
  cloud.plots = (cloud.plots || []).map((p) => ({
    ...p,
    photos: (localPlots.get(p.id) || {}).photos || {},
  }));
  return cloud;
}

function setCloudStatus(message, type = 'neutral') {
  const el = document.getElementById('cloudSyncStatus');
  if (!el) return;
  const color = type === 'ok'
    ? 'text-emerald-600 dark:text-emerald-400'
    : type === 'error'
      ? 'text-rose-600 dark:text-rose-400'
      : type === 'busy'
        ? 'text-sky-600 dark:text-sky-400'
        : 'text-slate-400';
  el.className = 'text-[10px] font-medium truncate max-w-[190px] ' + color;
  el.textContent = message;
}

async function syncCloud() {
  if (!currentUser || !db) return;
  if (!cloudReady) {
    setCloudStatus('คลาวด์ยังไม่พร้อม · ข้อมูลอยู่ในเครื่อง', 'error');
    return;
  }
  const uid = currentUser.uid;
  setCloudStatus('กำลังซิงก์ข้อมูล…', 'busy');
  try {
    await db.collection('users').doc(uid).collection('farm').doc('state').set(
      {
        farmData: cloudSafeState(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
    if (currentUser && currentUser.uid === uid) setCloudStatus('ซิงก์คลาวด์แล้ว', 'ok');
  } catch (err) {
    console.error('Cloud sync failed:', err);
    setCloudStatus('ซิงก์ไม่สำเร็จ · เก็บไว้ในเครื่องแล้ว', 'error');
    showMsg('บันทึกในเครื่องแล้ว แต่ซิงก์คลาวด์ไม่สำเร็จ');
  }
}

function persistWithoutFullRender(immediate = false) {
  if (!currentUser) return;
  saveLocal();
  if (!isLoadingState && db && cloudReady) {
    clearTimeout(saveTimer);
    if (immediate) syncCloud();
    else saveTimer = setTimeout(syncCloud, 600);
  }
}

function save(immediate = false) {
  if (!currentUser) return;
  saveLocal();
  renderAll();
  if (!isLoadingState && db && cloudReady) {
    clearTimeout(saveTimer);
    if (immediate) syncCloud();
    else saveTimer = setTimeout(syncCloud, 600);
  }
}

// ============================================================================
// Firebase Authentication
// ============================================================================
function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey && !firebaseConfig.apiKey.includes('ใส่_') &&
    firebaseConfig.projectId && !firebaseConfig.projectId.includes('ใส่_') &&
    firebaseConfig.appId && !firebaseConfig.appId.includes('ใส่_')
  );
}

function setAuthNotice(msg, type = 'error') {
  const el = document.getElementById('authNotice');
  if (!el) return;
  el.textContent = msg;
  el.className = 'text-xs leading-relaxed rounded-xl p-3 mb-4 border ' + (
    type === 'success'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800'
      : 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-900/20 dark:text-rose-300 dark:border-rose-800'
  );
  el.classList.remove('hidden');
}

function clearAuthNotice() {
  const el = document.getElementById('authNotice');
  if (el) el.classList.add('hidden');
}

function setAuthMode(mode) {
  authMode = mode;
  clearAuthNotice();
  const reg = mode === 'register';
  document.getElementById('authNameWrap').classList.toggle('hidden', !reg);
  document.getElementById('authConfirmWrap').classList.toggle('hidden', !reg);
  document.getElementById('forgotPasswordBtn').classList.toggle('hidden', reg);
  document.getElementById('loginModeBtn').className = 'rounded-xl py-2.5 text-sm font-bold transition ' + (!reg ? 'bg-white dark:bg-slate-700 shadow text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400');
  document.getElementById('registerModeBtn').className = 'rounded-xl py-2.5 text-sm font-bold transition ' + (reg ? 'bg-white dark:bg-slate-700 shadow text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400');
  document.getElementById('authSubmitText').textContent = reg ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ';
  document.getElementById('authSubmitBtn').querySelector('i').className = reg ? 'fa-solid fa-user-plus mr-2' : 'fa-solid fa-right-to-bracket mr-2';
  document.getElementById('authPassword').autocomplete = reg ? 'new-password' : 'current-password';
  document.getElementById('authConfirmPassword').required = reg;
}

function friendlyAuthError(err) {
  const messages = {
    'auth/invalid-email': 'รูปแบบอีเมลไม่ถูกต้อง',
    'auth/user-not-found': 'ไม่พบบัญชีนี้ กรุณาตรวจสอบอีเมลหรือสมัครสมาชิก',
    'auth/wrong-password': 'รหัสผ่านไม่ถูกต้อง',
    'auth/invalid-credential': 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
    'auth/email-already-in-use': 'อีเมลนี้สมัครสมาชิกแล้ว',
    'auth/weak-password': 'รหัสผ่านสั้นเกินไป ต้องมีอย่างน้อย 6 ตัวอักษร',
    'auth/network-request-failed': 'เชื่อมต่ออินเทอร์เน็ตไม่ได้',
    'auth/too-many-requests': 'พยายามหลายครั้งเกินไป กรุณาลองใหม่ภายหลัง',
    'auth/operation-not-allowed': 'ยังไม่ได้เปิดวิธีเข้าสู่ระบบอีเมล/รหัสผ่านใน Firebase',
    'auth/unauthorized-domain': 'โดเมนเว็บไซต์นี้ยังไม่ได้เพิ่มใน Firebase Authentication',
  };
  return messages[err.code] || ('ทำรายการไม่สำเร็จ: ' + (err.message || err.code || 'เกิดข้อผิดพลาด'));
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  clearAuthNotice();
  if (!isFirebaseConfigured() || !auth) {
    setAuthNotice('ยังไม่ได้ตั้งค่า Firebase: แก้ firebaseConfig ใน assets/app.js แล้วเปิด Authentication > Email/Password');
    return;
  }
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;
  if (authMode === 'register') {
    const name = document.getElementById('authName').value.trim();
    const confirm = document.getElementById('authConfirmPassword').value;
    if (password !== confirm) {
      setAuthNotice('รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน');
      return;
    }
    try {
      const cred = await auth.createUserWithEmailAndPassword(email, password);
      if (name) await cred.user.updateProfile({ displayName: name });
      setAuthNotice('สมัครสมาชิกสำเร็จ กำลังเปิดแอป...', 'success');
    } catch (err) {
      setAuthNotice(friendlyAuthError(err));
    }
  } else {
    try {
      await auth.signInWithEmailAndPassword(email, password);
    } catch (err) {
      setAuthNotice(friendlyAuthError(err));
    }
  }
}

async function resetPassword() {
  if (!auth) {
    setAuthNotice('กรุณาตั้งค่า Firebase ก่อนใช้งาน');
    return;
  }
  const email = document.getElementById('authEmail').value.trim();
  if (!email) {
    setAuthNotice('กรอกอีเมลก่อนกดลืมรหัสผ่าน');
    return;
  }
  try {
    await auth.sendPasswordResetEmail(email);
    setAuthNotice('ส่งลิงก์รีเซ็ตรหัสผ่านไปยังอีเมลแล้ว', 'success');
  } catch (err) {
    setAuthNotice(friendlyAuthError(err));
  }
}

async function logout() {
  if (auth) {
    try {
      await auth.signOut();
    } catch (err) {
      showMsg(friendlyAuthError(err));
    }
  }
}

async function loadUserFarm(user) {
  currentUser = user;
  cloudReady = false;
  isLoadingState = true;
  setCloudStatus('กำลังโหลดข้อมูลบัญชี…', 'busy');
  const local = readLocalState();
  let loaded = null;
  let cloudReadSucceeded = false;

  try {
    if (!db) throw new Error('Firestore is not initialized');
    const snap = await db.collection('users').doc(user.uid).collection('farm').doc('state').get();
    cloudReadSucceeded = true;
    if (snap.exists) {
      const data = snap.data();
      loaded = data.farmData || null;
    }
  } catch (err) {
    console.warn('โหลด Firestore ไม่สำเร็จ: จะไม่เขียนข้อมูลกลับไปทับคลาวด์', err);
  }

  if (loaded) {
    loaded = mergePhotosFromLocal(loaded, local);
    state = normalizeState(loaded);
  } else if (local) {
    state = normalizeState(local);
  } else {
    let legacy = null;
    try {
      if (!localStorage.getItem(LEGACY_MIGRATION_KEY)) {
        const raw = localStorage.getItem(LEGACY_KEY);
        if (raw) legacy = JSON.parse(raw);
      }
    } catch (err) {
      console.warn('อ่านข้อมูลเวอร์ชันเก่าไม่ได้', err);
    }
    if (legacy && window.confirm('พบข้อมูลจากเวอร์ชันเก่าที่เก็บอยู่ในเบราว์เซอร์นี้ ต้องการนำเข้าข้อมูลนั้นเข้าบัญชี ' + (user.email || 'ปัจจุบัน') + ' หรือไม่?')) {
      state = normalizeState(legacy);
      try { localStorage.setItem(LEGACY_MIGRATION_KEY, user.uid); } catch (err) { console.warn(err); }
    } else {
      state = normalizeState(createDefaultState());
    }
  }

  applyTheme();
  saveLocal();
  document.getElementById('signedInEmail').textContent = user.displayName ? `${user.displayName} · ${user.email || ''}` : (user.email || 'บัญชีผู้ใช้');
  document.getElementById('authGate').classList.add('hidden');
  document.getElementById('appShell').classList.remove('hidden');
  document.documentElement.style.overflowY = 'auto';
  document.body.style.overflowY = 'auto';

  initSelects();
  renderAll();
  isLoadingState = false;
  cloudReady = cloudReadSucceeded;
  if (cloudReadSucceeded) {
    if (!loaded) await syncCloud();
    else setCloudStatus('ซิงก์คลาวด์แล้ว', 'ok');
  } else {
    setCloudStatus('คลาวด์ไม่พร้อม · ข้อมูลอยู่ในเครื่อง', 'error');
  }
  setTimeout(() => {
    if (plotMap) plotMap.invalidateSize();
    if (state.plots.length) refreshWeatherForecast(false);
  }, 180);
}

function setupFirebase() {
  const setup = document.getElementById('authSetupNotice');
  if (!isFirebaseConfigured()) {
    setup.innerHTML = 'ยังต้องใส่ค่าจาก Firebase Console ในตัวแปร <b>firebaseConfig</b> (ในไฟล์ assets/app.js) ก่อนใช้งานจริง';
    setup.className = 'text-xs leading-relaxed rounded-xl p-3 mb-4 border bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-900/20 dark:text-amber-200 dark:border-amber-800';
    setup.classList.remove('hidden');
    return;
  }
  try {
    if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
    auth = firebase.auth();
    db = firebase.firestore();
    auth.onAuthStateChanged(async (user) => {
      if (user) {
        try {
          await loadUserFarm(user);
        } catch (err) {
          console.error(err);
          document.getElementById('appShell').classList.remove('hidden');
          document.getElementById('authGate').classList.add('hidden');
          showMsg('เปิดระบบแล้ว แต่โหลดข้อมูลบางส่วนไม่สำเร็จ');
        }
      } else {
        currentUser = null;
        cloudReady = false;
        state = createDefaultState();
        setCloudStatus('ยังไม่ได้เข้าสู่ระบบ');
        document.getElementById('appShell').classList.add('hidden');
        document.getElementById('authGate').classList.remove('hidden');
      }
    });
  } catch (err) {
    console.error(err);
    setup.textContent = 'เริ่มต้น Firebase ไม่สำเร็จ ตรวจสอบค่า firebaseConfig และการเชื่อมต่ออินเทอร์เน็ต';
    setup.className = 'text-xs p-3 mb-4 rounded-xl bg-rose-50 text-rose-700 border border-rose-200';
    setup.classList.remove('hidden');
  }
}

// ============================================================================
// Theme, Navigation & Plot Switching
// ============================================================================
function applyTheme() {
  const icon = document.getElementById('themeIcon');
  if (state.theme === 'dark') {
    document.documentElement.classList.add('dark');
    if (icon) icon.className = 'fa-solid fa-sun text-amber-300';
  } else {
    document.documentElement.classList.remove('dark');
    if (icon) icon.className = 'fa-solid fa-moon text-slate-600';
  }
}

function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
  save();
}

function initSelects() {
  const groups = {};
  for (const k in RICE_V) {
    const g = RICE_V[k].group;
    (groups[g] ??= []).push(`<option value="${k}">${RICE_V[k].name} (${RICE_V[k].days} วัน)</option>`);
  }
  let opts = '';
  for (const g in groups) opts += `<optgroup label="${g}">${groups[g].join('')}</optgroup>`;
  const setVar = document.getElementById('setVariety');
  const newVar = document.getElementById('newVariety');
  const nextSeasonVar = document.getElementById('nextSeasonVariety');
  if (setVar) setVar.innerHTML = opts;
  if (newVar) newVar.innerHTML = opts;
  if (nextSeasonVar) nextSeasonVar.innerHTML = opts;
  const chemDate = document.getElementById('chemDateInput');
  if (chemDate) chemDate.value = dateISO();
  renderKbCategories();
  initRiceCalendarControls();
  renderExpenseCategoryPills();
  updateScoutPresets();
  updateNotificationStatusUI();
}

function switchTab(t) {
  if (!state.plots || !state.plots.length) {
    openAddPlotModal();
    return;
  }
  document.querySelectorAll('.tab-pane').forEach((el) => el.classList.remove('active'));
  const target = document.getElementById('tab-' + t);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-btn').forEach((b) => {
    const active = b.dataset.tab === t;
    b.classList.toggle('nav-active', active);
    b.classList.toggle('text-emerald-700', active);
    b.classList.toggle('dark:text-emerald-300', active);
    b.classList.toggle('text-slate-400', !active);
    b.classList.toggle('dark:text-slate-500', !active);
  });

  document.documentElement.style.overflowY = 'auto';
  document.body.style.overflowY = 'auto';
  window.scrollTo({ top: 0, behavior: 'auto' });

  if (t === 'dashboard') {
    refreshWeatherForecast(false);
  }
  if (t === 'map') {
    const p = getP();
    // Auto-open toolbar if plot isn't pinned or bounded yet so new users see tools immediately
    if (p && !isPlotPinned(p) && (!p.boundaryPoints || p.boundaryPoints.length < 3)) {
      setMapToolsCollapsed(false);
    }
    if (plotMap) {
      setTimeout(() => {
        plotMap.invalidateSize();
        if (mapNeedsFit) {
          mapNeedsFit = false;
          renderMapMarkers(true);
        }
      }, 120);
    }
  }
}

function selectPlot(plotId, targetTab = 'dashboard') {
  state.currPlot = plotId;
  // Always clean up temporary map drawings & NDVI when changing plots
  mapMeasurePoints = [];
  mapMode = 'pin';
  if (mapDrawLayer) mapDrawLayer.clearLayers();
  clearNdviLayer(false);
  mapNeedsFit = true;
  mapViewAll = false;
  weatherData = null;
  weatherRequestedKey = '';
  satelliteSurfaceData = null;
  satelliteRequestedKey = '';
  document.getElementById('plotSelectModal')?.classList.add('hidden');
  save();
  if (targetTab) switchTab(targetTab);
  refreshWeatherForecast(false);
}

// ============================================================================
// Weather & Satellite Surface Data
// ============================================================================
function weatherCoordinates() {
  const p = getP();
  if (!p) return { lat: null, lng: null, pinned: false, name: 'ยังไม่มีแปลงนา' };
  const pinned = isPlotPinned(p);
  return pinned
    ? { lat: Number(p.lat), lng: Number(p.lng), pinned: true, name: p.name }
    : { lat: null, lng: null, pinned: false, name: p.name + ' · ยังไม่ได้ปักหมุด' };
}

function weatherCodeInfo(code) {
  const c = Number(code);
  if (c === 0) return { label: 'ท้องฟ้าแจ่มใส', icon: 'fa-sun', tone: 'text-amber-500', summary: 'อากาศค่อนข้างโปร่ง' };
  if ([1, 2].includes(c)) return { label: 'มีเมฆบางส่วน', icon: 'fa-cloud-sun', tone: 'text-amber-500', summary: 'มีเมฆสลับแดด' };
  if (c === 3) return { label: 'เมฆมาก', icon: 'fa-cloud', tone: 'text-slate-500', summary: 'ท้องฟ้าครึ้ม' };
  if ([45, 48].includes(c)) return { label: 'มีหมอก', icon: 'fa-smog', tone: 'text-slate-500', summary: 'ทัศนวิสัยอาจลดลง' };
  if ([51, 53, 55, 56, 57].includes(c)) return { label: 'ฝนปรอย', icon: 'fa-cloud-rain', tone: 'text-sky-500', summary: 'มีโอกาสพื้นเปียก' };
  if ([61, 63, 65, 66, 67].includes(c)) return { label: 'ฝนตก', icon: 'fa-cloud-showers-heavy', tone: 'text-sky-600', summary: 'ติดตามปริมาณฝน' };
  if ([80, 81, 82].includes(c)) return { label: 'ฝนเป็นช่วง', icon: 'fa-cloud-showers-heavy', tone: 'text-sky-600', summary: 'ฝนอาจตกเป็นระยะ' };
  if ([95, 96, 99].includes(c)) return { label: 'ฝนฟ้าคะนอง', icon: 'fa-cloud-bolt', tone: 'text-indigo-600', summary: 'เฝ้าระวังฟ้าคะนอง' };
  return { label: 'สภาพอากาศแปรปรวน', icon: 'fa-cloud-sun', tone: 'text-slate-500', summary: 'ตรวจสภาพจริงก่อนทำงาน' };
}

function dayLabel(dateStr, index) {
  if (index === 0) return 'วันนี้';
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric', month: 'short' });
}

function dateLabelLong(dateStr) {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long' });
}

function getDailyAdvice(d) {
  const val = (k) => {
    const n = Number(d[k]);
    return d[k] !== null && d[k] !== undefined && Number.isFinite(n) ? n : null;
  };
  const rainProb = val('precipitation_probability_max');
  const rain = val('precipitation_sum');
  const wind = val('wind_speed_10m_max');
  const gust = val('wind_gusts_10m_max');
  const tmax = val('temperature_2m_max');
  const uv = val('uv_index_max');
  const code = val('weather_code');
  const tips = [];
  let level = 'ตรวจสภาพจริง';
  let badge = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200';

  if (rainProb === null || rain === null || wind === null || gust === null || tmax === null) {
    tips.push({ icon: 'fa-circle-info', title: 'ข้อมูลพยากรณ์ไม่ครบ', text: 'ระบบยังประเมินความเหมาะสมไม่ได้ครบ โปรดอัปเดตพยากรณ์และตรวจอากาศจริงก่อนทำงาน' });
  } else if (rainProb >= 60 || rain >= 8) {
    level = 'ระวังฝน';
    badge = 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-200';
    tips.push({ icon: 'fa-cloud-rain', title: 'ติดตามฝนและระดับน้ำ', text: `โอกาสฝน ${fmtNum(rainProb)}% และคาดฝนรวม ${fmtNum(rain, 1)} มม. ตรวจคันนา/ทางระบายน้ำ เลี่ยงพ่นสารก่อนช่วงฝนที่อาจชะล้าง โดยต้องยึดช่วงทนฝนบนฉลาก` });
  } else if (rainProb >= 30 || rain >= 2) {
    level = 'ติดตามฝน';
    badge = 'bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-200';
    tips.push({ icon: 'fa-cloud-sun-rain', title: 'เช็กพยากรณ์รายชั่วโมงอีกครั้ง', text: `โอกาสฝน ${fmtNum(rainProb)}% ฝนรวม ${fmtNum(rain, 1)} มม. ประเมินระยะเวลาปลอดฝนและระดับน้ำก่อนเริ่มงาน` });
  } else {
    tips.push({ icon: 'fa-seedling', title: 'ตรวจแปลงก่อนเริ่มงาน', text: 'แนวโน้มฝนไม่สูงมาก แต่ให้ตรวจความชื้นดิน ระดับน้ำ วัชพืช และสภาพใบข้าวจริงก่อนตัดสินใจ' });
  }

  const thunder = [95, 96, 99].includes(code);
  let spray = { status: 'มีเงื่อนไข', tone: 'amber', text: 'ข้อมูลรายวันเป็นเพียงการคัดกรอง ไม่ได้ยืนยันว่ามีช่วงปลอดฝนตลอดวัน ต้องตรวจพยากรณ์รายชั่วโมง ลมจริง และฉลากก่อนพ่น' };
  if (rainProb === null || rain === null || wind === null || gust === null || tmax === null) {
    spray = { status: 'ยังประเมินไม่ได้', tone: 'amber', text: 'ข้อมูลอากาศไม่ครบ ไม่ควรใช้ระบบนี้ตัดสินใจพ่นเพียงอย่างเดียว' };
  } else if (thunder || rainProb >= 60 || rain >= 5 || wind >= 15 || gust >= 25) {
    spray = { status: 'ควรเลื่อน', tone: 'rose', text: `ความเสี่ยงฝน/ฟ้าคะนองหรือลมสูง (ฝน ${fmtNum(rainProb)}%, ${fmtNum(rain, 1)} มม., ลมสูงสุด ${fmtNum(wind)} กม./ชม., กระโชก ${fmtNum(gust)} กม./ชม.) เสี่ยงชะล้างหรือปลิวออกนอกแปลง รอช่วงที่ฉลากอนุญาตและลมเหมาะสม` };
  } else if (rainProb >= 30 || rain >= 1 || wind > 10 || gust >= 18 || tmax >= 34 || Number(uv) >= 8) {
    spray = { status: 'ทำได้เมื่อเงื่อนไขเหมาะ', tone: 'amber', text: `มีเงื่อนไขเรื่องฝน ลม หรือความร้อน (โอกาสฝน ${fmtNum(rainProb)}%, ลมสูงสุด ${fmtNum(wind)} กม./ชม., อุณหภูมิสูงสุด ${fmtNum(tmax)}°C) ให้รอช่วงลมอ่อน เลี่ยงแดดจัด และตรวจช่วงทนฝน/อุณหภูมิบนฉลาก` };
  } else if (wind < 2) {
    spray = { status: 'ตรวจลมจริงก่อนพ่น', tone: 'amber', text: 'ลมที่พยากรณ์ต่ำมากอาจไม่ใช่ช่วงที่เหมาะเสมอไป ให้ตรวจลมระดับหัวฉีดและสภาพอากาศหน้างานก่อนตัดสินใจ' };
  } else {
    spray = { status: 'แนวโน้มค่อนข้างเหมาะ', tone: 'green', text: `ฝนและลมที่คาดการณ์ไม่สูงมาก (โอกาสฝน ${fmtNum(rainProb)}%, ลมสูงสุด ${fmtNum(wind)} กม./ชม.) แต่ยังต้องตรวจลมจริง ทิศทางลม พืชข้างเคียง และระยะปลอดฝนตามฉลาก` };
  }

  let fertilizer = { status: 'พอวางแผนได้', tone: 'green', text: 'พิจารณาหว่านเมื่อถึงระยะข้าวและใส่ตามอัตราที่แนะนำ จัดการระดับน้ำไม่ให้ปุ๋ยไหลออกนอกแปลงหรือคันนาล้น' };
  if (rainProb === null || rain === null) {
    fertilizer = { status: 'ยังประเมินไม่ได้', tone: 'amber', text: 'ข้อมูลฝนไม่ครบ ให้ตรวจพยากรณ์และสภาพน้ำจริงก่อนหว่านปุ๋ย' };
  } else if (rain >= 10 || (rainProb >= 70 && rain >= 5)) {
    fertilizer = { status: 'ควรเลื่อนหากเสี่ยงน้ำไหลออก', tone: 'rose', text: `คาดฝนรวม ${fmtNum(rain, 1)} มม. และโอกาสฝน ${fmtNum(rainProb)}% หากมีโอกาสน้ำไหลล้น/ระบายออก ควรเลื่อนการหว่านจนจัดการน้ำได้ เพื่อช่วยลดการสูญเสียปุ๋ย` };
  } else if (rainProb >= 50 || rain >= 3) {
    fertilizer = { status: 'มีเงื่อนไข', tone: 'amber', text: `คาดฝน ${fmtNum(rain, 1)} มม. โอกาสฝน ${fmtNum(rainProb)}% ควรตรวจคันนา ความลึกของน้ำ และการไหลบ่าก่อนหว่าน` };
  } else {
    fertilizer = { status: 'แนวโน้มพอเหมาะ', tone: 'green', text: 'หากถึงระยะใส่ปุ๋ยจริง ให้ลดน้ำขังลึก/ป้องกันน้ำไหลออกก่อนหว่าน และจัดการน้ำตามวิธีปลูกกับคำแนะนำปุ๋ย' };
  }

  if (tmax !== null && (tmax >= 35 || Number(uv) >= 8)) {
    tips.push({ icon: 'fa-sun', title: 'ระวังแดดร้อน', text: `อุณหภูมิสูงสุด ${fmtNum(tmax)}°C${uv !== null ? ` และ UV สูงสุด ${fmtNum(uv)}` : ''} พิจารณาทำงานช่วงเช้าหรือเย็น ไม่พ่นสารในสภาพที่ฉลากห้าม` });
  }
  if (wind !== null && gust !== null) {
    if (wind >= 10 || gust >= 20) {
      tips.push({ icon: 'fa-wind', title: 'ลมเสี่ยงต่อการฟุ้งกระจาย', text: `ลมสูงสุด ${fmtNum(wind)} กม./ชม. และกระโชก ${fmtNum(gust)} กม./ชม. ให้ตรวจลมที่ระดับหัวฉีด ไม่พ่นเมื่อเสี่ยงละอองออกนอกแปลง` });
    } else {
      tips.push({ icon: 'fa-clipboard-check', title: 'ใช้ข้อมูลเป็นตัวช่วยวางแผน', text: 'ค่าลมและฝนเป็นแบบจำลองรายวัน ไม่ได้แทนการตรวจหน้างานหรือฉลากสารเคมี' });
    }
  }
  return { level, badge, tips, spray, fertilizer };
}

function operationAdviceCard(op, title, icon, compact = false) {
  const tones = {
    green: 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-200',
    amber: 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-200',
    rose: 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-900/20 dark:border-rose-800 dark:text-rose-200',
  };
  const cls = tones[op?.tone] || tones.amber;
  return `<div class="rounded-xl border ${cls} ${compact ? 'p-2.5' : 'p-3'}"><div class="flex items-center justify-between gap-2 mb-1"><div class="font-extrabold text-[11px]"><i class="fa-solid ${icon} mr-1.5"></i>${title}</div><span class="rounded-full bg-white/80 dark:bg-black/25 px-2 py-0.5 text-[9px] font-black">${escapeHTML(op?.status || 'ตรวจสอบ')}</span></div><div class="text-[10px] leading-relaxed">${escapeHTML(op?.text || 'ตรวจข้อมูลอากาศและสภาพแปลงจริงก่อนเริ่มงาน')}</div></div>`;
}

function renderSatelliteSurfaceData() {
  const loc = weatherCoordinates();
  const badge = document.getElementById('satelliteSurfaceBadge');
  const note = document.getElementById('satelliteSurfaceNote');
  const ndvi = document.getElementById('satelliteNdvi');
  const lst = document.getElementById('satelliteLST');
  const soil = document.getElementById('satelliteSoilMoisture');
  const set = (el, value) => { if (el) el.textContent = value; };

  if (!loc.pinned) {
    set(ndvi, '—'); set(lst, '—'); set(soil, '—');
    if (badge) { badge.textContent = 'รอพิกัดแปลง'; badge.className = 'text-[10px] font-bold rounded-full px-2.5 py-0.5 bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200'; }
    if (note) note.textContent = 'ปักหมุดแปลงหรือตีขอบแปลงก่อน เพื่อให้ข้อมูลดาวเทียมตรงกับพื้นที่เพาะปลูก';
  } else if (!satelliteSurfaceConfig.endpoint) {
    set(ndvi, '—'); set(lst, '—'); set(soil, '—');
    if (badge) { badge.textContent = 'ต้องเชื่อม backend'; badge.className = 'text-[10px] font-bold rounded-full px-2.5 py-0.5 bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'; }
    if (note) note.textContent = 'เตรียมจุดเชื่อม Sentinel-2 / Landsat แล้ว: ตั้งค่า satelliteSurfaceConfig.endpoint เป็น backend ที่อนุญาตแล้วเท่านั้น';
  } else if (!satelliteSurfaceData) {
    set(ndvi, '—'); set(lst, '—'); set(soil, '—');
    if (badge) { badge.textContent = satelliteFetchBusy ? 'กำลังโหลด...' : 'ยังไม่มีข้อมูล'; badge.className = 'text-[10px] font-bold rounded-full px-2.5 py-0.5 bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200'; }
    if (note) note.textContent = satelliteFetchBusy ? 'กำลังดึงข้อมูลภาพดาวเทียมล่าสุด...' : 'กดปุ่มรีเฟรชเพื่อลองดึงข้อมูลภาพดาวเทียมอีกครั้ง';
  } else {
    const d = satelliteSurfaceData;
    set(ndvi, d.ndvi == null ? '—' : fmtNum(d.ndvi, 2));
    set(lst, d.landSurfaceTemperature == null ? '—' : fmtNum(d.landSurfaceTemperature, 1) + '°C');
    set(soil, d.soilMoisture == null ? '—' : fmtNum(d.soilMoisture, 1) + '%');
    if (badge) { badge.textContent = 'ข้อมูลล่าสุด'; badge.className = 'text-[10px] font-bold rounded-full px-2.5 py-0.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'; }
    if (note) {
      const when = d.observedAt ? `ภาพวันที่ ${d.observedAt}` : 'ไม่ระบุวันที่ภาพ';
      note.textContent = `${d.source || satelliteSurfaceConfig.defaultSource} · ${when} · NDVI/อุณหภูมิผิวดินเป็นค่าระดับภาพ ไม่ใช่การวัดดินใต้ผิวโดยตรง`;
    }
  }
  renderBoundaryAnalysis();
  renderSatelliteYieldEstimation();
  renderWaterAdvice();
}

function renderFarmForecast() {
  const badge = document.getElementById('farmForecastBadge');
  const note = document.getElementById('farmForecastNote');
  const dryEl = document.getElementById('farmForecastDry');
  const wetEl = document.getElementById('farmForecastWet');
  const heatEl = document.getElementById('farmForecastHeat');
  const loc = weatherCoordinates();
  const daily = weatherData?.daily;
  const set = (el, value) => { if (el) el.textContent = value; };

  if (!loc.pinned || !daily?.time?.length) {
    set(dryEl, '—'); set(wetEl, '—'); set(heatEl, '—');
    if (badge) { badge.textContent = loc.pinned ? 'รอพยากรณ์' : 'รอพิกัดแปลง'; badge.className = 'text-[10px] font-bold rounded-full px-2.5 py-0.5 bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200'; }
    if (note) note.textContent = loc.pinned ? 'กำลังรอข้อมูลพยากรณ์ 7 วัน' : 'ปักหมุดแปลงก่อนเพื่อคำนวณแนวโน้มเฉพาะพื้นที่';
    return;
  }

  const n = Math.min(7, daily.time.length);
  const sum = (name) => Array.from({ length: n }, (_, i) => Number(daily[name]?.[i]) || 0).reduce((a, b) => a + b, 0);
  const count = (fn) => Array.from({ length: n }, (_, i) => fn(i)).filter(Boolean).length;
  const rain = sum('precipitation_sum');
  const hot = count((i) => (Number(daily.temperature_2m_max?.[i]) || 0) >= 35);
  const veryHot = count((i) => (Number(daily.temperature_2m_max?.[i]) || 0) >= 38);
  const dryDays = count((i) => (Number(daily.precipitation_sum?.[i]) || 0) < 2);
  const highSun = count((i) => (Number(daily.shortwave_radiation_sum?.[i]) || 0) >= 18);
  const heavyRain = count((i) => (Number(daily.precipitation_sum?.[i]) || 0) >= 25);

  let dry = Math.min(100, dryDays * 9 + highSun * 8 + hot * 7 + (rain < 15 ? 15 : 0));
  const wet = Math.min(100, heavyRain * 20 + (rain >= 70 ? 35 : rain >= 35 ? 15 : 0));
  const heat = Math.min(100, hot * 12 + veryHot * 10 + highSun * 5);
  if (Number.isFinite(Number(satelliteSurfaceData?.ndvi)) && Number(satelliteSurfaceData.ndvi) < 0.4) {
    dry = Math.min(100, dry + 12);
  }

  const lvl = (v) => v >= 60 ? { t: 'สูง', c: 'text-rose-600 dark:text-rose-400' } : v >= 35 ? { t: 'ปานกลาง', c: 'text-amber-600 dark:text-amber-400' } : { t: 'ต่ำ', c: 'text-emerald-600 dark:text-emerald-400' };
  const setLvl = (el, v) => {
    if (!el) return;
    const l = lvl(v);
    el.innerHTML = `<span class="${l.c}">${l.t}</span><span class="block text-[9px] font-normal text-slate-400">${fmtNum(v)}%</span>`;
  };
  setLvl(dryEl, dry); setLvl(wetEl, wet); setLvl(heatEl, heat);

  const highest = Math.max(dry, wet, heat);
  const label = highest >= 60 ? 'ควรตรวจแปลง' : highest >= 35 ? 'ติดตามใกล้ชิด' : 'แนวโน้มปกติ';
  const tone = highest >= 60 ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-200' : highest >= 35 ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200';
  if (badge) { badge.textContent = label; badge.className = 'text-[10px] font-bold rounded-full px-2.5 py-0.5 ' + tone; }
  const summary = highest < 35
    ? '7 วันนี้อากาศค่อนข้างปกติ ไม่มีความเสี่ยงเด่น ตรวจแปลงตามรอบปกติ'
    : highest === dry
      ? '7 วันนี้ฝนน้อยและแดดจัด น้ำในแปลงอาจไม่พอ ควรเช็กระดับน้ำทุกวัน'
      : highest === wet
        ? '7 วันนี้อาจมีฝนหนัก น้ำอาจท่วมแปลง ควรเช็กทางระบายน้ำและคันนา'
        : '7 วันนี้อากาศร้อนจัด ข้าวอาจเครียด ควรรักษาระดับน้ำและเลี่ยงงานกลางแดด';
  if (note) {
    note.innerHTML = `<span class="block text-[11px] font-bold text-slate-700 dark:text-slate-200">${escapeHTML(summary)}</span><span class="block mt-0.5">รายละเอียด: ฝนรวม ${fmtNum(rain, 1)} มม. · วันร้อน (≥35°C) ${hot} วัน · วันแดดแรง ${highSun} วัน</span>`;
  }
}

async function refreshSatelliteSurfaceData(force = false) {
  const loc = weatherCoordinates();
  if (!loc.pinned || !satelliteSurfaceConfig.endpoint) {
    satelliteSurfaceData = null;
    satelliteRequestedKey = '';
    satelliteFetchBusy = false;
    renderSatelliteSurfaceData();
    renderFarmForecast();
    return;
  }
  const key = `${loc.lat.toFixed(4)},${loc.lng.toFixed(4)}`;
  if (satelliteFetchBusy || (!force && satelliteRequestedKey === key && satelliteSurfaceData)) {
    renderSatelliteSurfaceData();
    renderFarmForecast();
    return;
  }
  satelliteRequestedKey = key;
  satelliteFetchBusy = true;
  satelliteSurfaceData = null;
  renderSatelliteSurfaceData();
  renderFarmForecast();
  try {
    const token = currentUser ? await currentUser.getIdToken() : null;
    if (!token) throw new Error('Not signed in');
    const res = await fetch(satelliteSurfaceConfig.endpoint, {
      method: 'POST',
      cache: 'no-store',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ idToken: token, latitude: loc.lat, longitude: loc.lng }),
    });
    if (!res.ok) throw new Error('Satellite API HTTP ' + res.status);
    const data = await res.json();
    if (data && data.error) throw new Error(data.error);
    if (!data || typeof data !== 'object') throw new Error('Satellite API returned invalid data');
    const now = weatherCoordinates();
    const nowKey = now.pinned ? `${now.lat.toFixed(4)},${now.lng.toFixed(4)}` : '';
    if (nowKey === key) {
      satelliteSurfaceData = data;
      if (data.observedAt && isValidCoord(data.ndvi)) {
        recordPlotNdviPoint(getP(), data.observedAt, Number(data.ndvi));
      }
    }
  } catch (err) {
    console.warn('Satellite surface data failed:', err);
    satelliteSurfaceData = null;
  } finally {
    satelliteFetchBusy = false;
    renderSatelliteSurfaceData();
    renderFarmForecast();
  }
}

function renderHourlyForecast() {
  const box = document.getElementById('hourlyForecastScroll');
  const badge = document.getElementById('hourlyForecastBadge');
  const note = document.getElementById('hourlyForecastNote');
  if (!box) return;
  const loc = weatherCoordinates();
  const h = weatherData?.hourly;
  const setBadge = (txt, cls) => {
    if (badge) { badge.textContent = txt; badge.className = 'text-[10px] font-bold rounded-full px-2.5 py-0.5 ' + cls; }
  };
  if (!loc.pinned || !h || !Array.isArray(h.time) || !h.time.length) {
    box.innerHTML = `<div class="text-xs text-slate-500 py-3 px-1">${loc.pinned ? 'กำลังรอข้อมูลรายชั่วโมง...' : 'ปักหมุดแปลงที่แท็บ “แผนที่” ก่อน เพื่อดูพยากรณ์รายชั่วโมง'}</div>`;
    setBadge(loc.pinned ? 'รอข้อมูล' : 'รอพิกัดแปลง', 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200');
    return;
  }
  const today = weatherData.daily?.time?.[0] || h.time[0].slice(0, 10);
  const nowStr = weatherData.current?.time || '';
  const nowHr = nowStr.slice(0, 10) === today ? Number(nowStr.slice(11, 13)) : -1;
  const num = (arr, i) => {
    const v = arr?.[i];
    if (v === null || v === undefined) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };
  const items = [];
  h.time.forEach((t, i) => {
    if (t.slice(0, 10) !== today) return;
    const hr = Number(t.slice(11, 13));
    if (hr < 6 || hr > 22 || hr % 2) return;
    items.push({
      hr,
      temp: num(h.temperature_2m, i),
      prob: num(h.precipitation_probability, i),
      rain: num(h.precipitation, i),
      sun: num(h.shortwave_radiation, i),
      wind: num(h.wind_speed_10m, i),
      code: num(h.weather_code, i),
    });
  });
  if (!items.length) {
    box.innerHTML = '<div class="text-xs text-slate-500 py-3 px-1">ไม่มีข้อมูลรายชั่วโมงของวันนี้</div>';
    setBadge('ไม่มีข้อมูล', 'bg-slate-100 text-slate-600');
    return;
  }
  const period = (hr) => hr < 12 ? 'เช้า' : hr < 16 ? 'บ่าย' : hr < 19 ? 'เย็น' : 'ค่ำ';
  items.forEach((it) => { it.dry = it.prob !== null && it.prob < 30 && (it.rain === null || it.rain < 0.3); });
  box.innerHTML = items.map((it) => {
    const info = weatherCodeInfo(it.code);
    let icon = info.icon;
    let tone = info.tone;
    if (it.hr >= 18 && [0, 1, 2].includes(it.code)) { icon = 'fa-moon'; tone = 'text-slate-500'; }
    const isNow = nowHr >= 0 && nowHr >= it.hr && nowHr < it.hr + 2;
    return `<div class="hour-card ${it.dry ? 'dry' : ''} ${isNow ? 'now' : ''}"><div class="text-[11px] font-black">${String(it.hr).padStart(2, '0')}:00</div><div class="text-[9px] text-slate-500 dark:text-slate-400">${period(it.hr)}${isNow ? ' · ตอนนี้' : ''}</div><i class="fa-solid ${icon} ${tone} text-xl my-1.5"></i><div class="text-sm font-black">${it.temp === null ? '—' : Math.round(it.temp) + '°'}</div><div class="text-[10px] font-bold text-sky-600 dark:text-sky-400 mt-1"><i class="fa-solid fa-cloud-rain mr-0.5"></i>${it.prob === null ? '—' : fmtNum(it.prob) + '%'}</div><div class="text-[9px] text-slate-500">${it.rain === null ? '—' : fmtNum(it.rain, 1)} มม.</div><div class="text-[10px] font-bold text-amber-600 dark:text-amber-400 mt-1"><i class="fa-solid fa-sun mr-0.5"></i>${it.sun === null ? '—' : fmtNum(it.sun)}</div><div class="text-[8px] text-slate-400">W/m²</div><div class="text-[9px] text-slate-500 mt-1"><i class="fa-solid fa-wind mr-0.5"></i>${it.wind === null ? '—' : fmtNum(it.wind)} กม./ชม.</div></div>`;
  }).join('');

  const groups = [];
  let cur = null;
  items.forEach((it) => {
    if (it.dry) {
      if (cur && cur.end === it.hr) cur.end = it.hr + 2;
      else { cur = { start: it.hr, end: it.hr + 2 }; groups.push(cur); }
    }
  });
  const pad = (n) => String(n).padStart(2, '0') + ':00';
  if (groups.length) {
    setBadge('มีช่วงปลอดฝน', 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200');
    if (note) note.textContent = 'ช่วงที่แนวโน้มปลอดฝน (โอกาสฝน < 30%): ' + groups.map((g) => pad(g.start) + '–' + pad(g.end)).join(', ') + ' · ต้องตรวจลม สภาพจริง และฉลากสารก่อนพ่น/ใส่ปุ๋ย';
  } else {
    setBadge('ระวังฝน', 'bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-200');
    if (note) note.textContent = 'วันนี้ยังไม่พบช่วงที่ปลอดฝนชัดเจน (โอกาสฝน < 30%) ควรเลื่อนงานพ่นยา/ใส่ปุ๋ยหากเสี่ยงชะล้าง และตรวจสภาพจริงก่อนทำงาน';
  }
}

function getWeatherSkyTheme(code, timeStr) {
  const c = Number(code);
  const hr = timeStr && timeStr.length >= 13 ? Number(timeStr.slice(11, 13)) : new Date().getHours();
  const isNight = Number.isFinite(hr) && (hr >= 19 || hr < 6);
  if ([95, 96, 99].includes(c)) return { sky: 'sky-storm', iconTone: 'text-amber-300' };
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(c)) return { sky: 'sky-rain', iconTone: 'text-sky-200' };
  if (isNight) return { sky: 'sky-night', iconTone: 'text-amber-200' };
  if (c === 0) return { sky: 'sky-sunny', iconTone: 'text-amber-200' };
  if ([1, 2].includes(c)) return { sky: 'sky-partly', iconTone: 'text-amber-200' };
  return { sky: 'sky-cloudy', iconTone: 'text-slate-100' };
}

function updateWeatherSummary() {
  const loc = weatherCoordinates();
  const hero = document.getElementById('weatherHubHero');
  const label = document.getElementById('weatherLocationLabel');
  if (label) {
    label.innerHTML = `<i class="fa-solid fa-location-dot text-amber-300"></i><span class="truncate">${loc.pinned ? escapeHTML(loc.name) : 'ปักหมุดแปลงเพื่อดูอากาศเฉพาะจุด'}</span>`;
  }
  const modalLoc = document.getElementById('weatherModalLocation');
  if (modalLoc) modalLoc.textContent = loc.pinned ? `${loc.name} · ${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)}` : `${loc.name} — ยังไม่ได้ดึงพยากรณ์จนกว่าจะมีพิกัดจริง`;

  const current = weatherData?.current;
  const daily = weatherData?.daily;
  const temp = document.getElementById('weatherCurrentTemp');
  const cond = document.getElementById('weatherCurrentCondition');
  const hiLo = document.getElementById('weatherHiLo');
  const feels = document.getElementById('weatherFeelsLike');
  const icon = document.getElementById('weatherCurrentIcon');
  const wind = document.getElementById('weatherWindValue');
  const humidity = document.getElementById('weatherHumidityValue');
  const rain = document.getElementById('weatherRainValue');
  const solar = document.getElementById('weatherSolarValue');

  renderFarmForecast();
  renderHourlyForecast();

  if (!loc.pinned) {
    if (hero) hero.className = 'weather-hub-hero sky-unpinned p-5';
    if (temp) temp.textContent = '—°';
    if (cond) cond.textContent = 'รอปักหมุดตำแหน่งแปลงนา';
    if (hiLo) hiLo.textContent = 'แตะปุ่มแผนที่เพื่อปักหมุดหรือตีขอบแปลง';
    if (feels) feels.textContent = '';
    if (icon) icon.className = 'fa-solid fa-map-location-dot text-emerald-200';
    if (wind) wind.textContent = '—';
    if (humidity) humidity.textContent = '—';
    if (rain) rain.textContent = '—';
    if (solar) solar.textContent = '—';
    const adv = document.getElementById('weatherTodayAdvice');
    if (adv) adv.innerHTML = '<div class="text-xs leading-relaxed">ระบบจะไม่แสดงพยากรณ์จากพิกัดสำรอง เพื่อป้องกันข้อมูลคลาดเคลื่อน กรุณาไปที่แท็บแผนที่แล้วปักหมุดหรือตีขอบแปลง</div>';
    const badge = document.getElementById('weatherAdviceBadge');
    if (badge) { badge.textContent = 'รอพิกัดแปลง'; badge.className = 'text-[10px] font-bold rounded-full px-2.5 py-0.5 bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200'; }
    renderWaterAdvice();
    return;
  }
  if (!current || !daily) {
    if (hero) hero.className = 'weather-hub-hero sky-partly p-5';
    if (temp) temp.textContent = '--°';
    if (cond) cond.textContent = weatherFetchBusy ? 'กำลังโหลดพยากรณ์...' : 'ยังไม่มีข้อมูลพยากรณ์';
    if (hiLo) hiLo.textContent = 'สูงสุด —° · ต่ำสุด —°';
    if (feels) feels.textContent = '';
    if (icon) icon.className = 'fa-solid fa-cloud-sun text-white';
    if (wind) wind.textContent = '--';
    if (humidity) humidity.textContent = '--%';
    if (rain) rain.textContent = '--%';
    if (solar) solar.textContent = '--';
    const adv = document.getElementById('weatherTodayAdvice');
    if (adv) adv.innerHTML = weatherFetchBusy ? 'กำลังดึงข้อมูลพยากรณ์อากาศล่าสุด...' : 'โหลดข้อมูลไม่สำเร็จ กดปุ่มรีเฟรชบนการ์ดอากาศเพื่อลองอีกครั้ง';
    const badge = document.getElementById('weatherAdviceBadge');
    if (badge) badge.textContent = weatherFetchBusy ? 'กำลังโหลด' : 'รอข้อมูล';
    renderWaterAdvice();
    return;
  }

  const info = weatherCodeInfo(current.weather_code);
  const skyTheme = getWeatherSkyTheme(current.weather_code, current.time);
  const hrNow = current.time && current.time.length >= 13 ? Number(current.time.slice(11, 13)) : -1;
  const heroIcon = (hrNow >= 19 || (hrNow >= 0 && hrNow < 6)) && [0, 1, 2].includes(Number(current.weather_code))
    ? 'fa-moon'
    : info.icon;

  if (hero) hero.className = `weather-hub-hero ${skyTheme.sky} p-5`;
  if (temp) temp.textContent = `${Math.round(Number(current.temperature_2m))}°`;
  if (cond) cond.textContent = info.label;
  if (hiLo) {
    const tmax = daily.temperature_2m_max?.[0];
    const tmin = daily.temperature_2m_min?.[0];
    hiLo.textContent = `สูงสุด ${tmax == null ? '—' : Math.round(Number(tmax))}° · ต่ำสุด ${tmin == null ? '—' : Math.round(Number(tmin))}°`;
  }
  if (feels) {
    const appTemp = current.apparent_temperature;
    feels.textContent = appTemp == null ? '' : `· รู้สึกเหมือน ${Math.round(Number(appTemp))}°`;
  }
  if (icon) icon.className = `fa-solid ${heroIcon} ${skyTheme.iconTone}`;
  if (wind) wind.textContent = `${fmtNum(current.wind_speed_10m)} กม./ชม.`;
  if (humidity) humidity.textContent = `${fmtNum(current.relative_humidity_2m)}%`;
  if (rain) {
    const prob = daily.precipitation_probability_max?.[0];
    rain.textContent = prob == null ? '—' : `${fmtNum(prob)}%`;
  }
  if (solar) {
    const value = current.shortwave_radiation;
    solar.textContent = value == null ? '—' : `${fmtNum(value)} W/m²`;
  }

  const advice = getDailyAdvice({
    weather_code: daily.weather_code?.[0],
    temperature_2m_max: daily.temperature_2m_max?.[0],
    precipitation_probability_max: daily.precipitation_probability_max?.[0],
    precipitation_sum: daily.precipitation_sum?.[0],
    wind_speed_10m_max: daily.wind_speed_10m_max?.[0],
    wind_gusts_10m_max: daily.wind_gusts_10m_max?.[0],
    uv_index_max: daily.uv_index_max?.[0],
  });
  const adv = document.getElementById('weatherTodayAdvice');
  if (adv) {
    adv.innerHTML = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2">${operationAdviceCard(advice.spray, 'พ่นยา / ฮอร์โมน', 'fa-spray-can', true)}${operationAdviceCard(advice.fertilizer, 'หว่านปุ๋ย', 'fa-seedling', true)}</div>${advice.tips.slice(0, 1).map((t) => `<div class="flex items-start gap-2 text-[11px]"><i class="fa-solid ${t.icon} text-emerald-600 mt-0.5"></i><div><span class="font-extrabold">${escapeHTML(t.title)}:</span> ${escapeHTML(t.text)}</div></div>`).join('')}`;
  }
  const badge = document.getElementById('weatherAdviceBadge');
  if (badge) {
    badge.className = `text-[10px] font-bold rounded-full px-2.5 py-0.5 ${advice.badge}`;
    badge.textContent = advice.level;
  }
  renderWaterAdvice();
}

function renderWeatherForecastModal() {
  const box = document.getElementById('weatherForecastModalList');
  if (!box) return;
  updateWeatherSummary();
  const loc = weatherCoordinates();
  if (!loc.pinned) {
    box.innerHTML = '<div class="text-center py-8 px-4"><i class="fa-solid fa-map-location-dot text-3xl text-emerald-600 mb-3 block"></i><div class="font-extrabold text-sm">กรุณาปักหมุดแปลงนาก่อน</div><p class="text-xs text-slate-500 leading-relaxed mt-2">เพื่อไม่ให้พยากรณ์ผิดพื้นที่ ไปที่แท็บแผนที่ เลือกโหมดปักหมุดหรือตีขอบแปลง</p><button type="button" onclick="document.getElementById(\'weatherModal\').classList.add(\'hidden\');switchTab(\'map\');setMapMode(\'pin\');setMapToolsCollapsed(false);" class="mt-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-xs font-bold">ไปปักหมุดแปลงนา</button></div>';
    return;
  }
  const daily = weatherData?.daily;
  if (!daily || !Array.isArray(daily.time)) {
    box.innerHTML = '<div class="text-xs text-slate-500 py-8 text-center"><i class="fa-solid fa-cloud-arrow-down text-2xl mb-2 block"></i>ยังไม่มีข้อมูลพยากรณ์ กดปุ่มอัปเดตมุมขวาบนเพื่อโหลดใหม่</div>';
    return;
  }
  let html = '';
  daily.time.forEach((date, i) => {
    const info = weatherCodeInfo(daily.weather_code?.[i]);
    const tmin = daily.temperature_2m_min?.[i];
    const tmax = daily.temperature_2m_max?.[i];
    const prob = daily.precipitation_probability_max?.[i];
    const rain = daily.precipitation_sum?.[i];
    const wind = daily.wind_speed_10m_max?.[i];
    const gust = daily.wind_gusts_10m_max?.[i];
    const uv = daily.uv_index_max?.[i];
    const advice = getDailyAdvice({ weather_code: daily.weather_code?.[i], temperature_2m_max: tmax, precipitation_probability_max: prob, precipitation_sum: rain, wind_speed_10m_max: wind, wind_gusts_10m_max: gust, uv_index_max: uv });
    const sunrise = daily.sunrise?.[i]?.split('T')[1]?.slice(0, 5) || '—';
    const sunset = daily.sunset?.[i]?.split('T')[1]?.slice(0, 5) || '—';
    html += `<article class="weather-day-card mb-3"><div class="flex flex-wrap items-start justify-between gap-3"><div class="flex items-center gap-3 min-w-0"><div class="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-slate-800 flex items-center justify-center shrink-0"><i class="fa-solid ${info.icon} ${info.tone} text-2xl"></i></div><div><div class="text-xs font-black">${escapeHTML(dayLabel(date, i))} <span class="font-medium text-slate-400">· ${escapeHTML(dateLabelLong(date))}</span></div><div class="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">${escapeHTML(info.label)}</div></div></div><div class="text-right"><div class="text-xl font-black">${fmtNum(tmax)}° <span class="text-sm font-bold text-slate-400">/ ${fmtNum(tmin)}°</span></div><div class="text-[9px] text-slate-500">สูงสุด / ต่ำสุด</div></div></div><div class="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3"><div class="metric-card"><div class="text-[9px] text-slate-500"><i class="fa-solid fa-cloud-rain mr-1 text-sky-500"></i>โอกาสฝน</div><div class="text-sm font-extrabold mt-0.5">${prob == null ? '—' : fmtNum(prob) + '%'}</div><div class="text-[9px] text-slate-400">ฝนรวม ${fmtNum(rain, 1)} มม.</div></div><div class="metric-card"><div class="text-[9px] text-slate-500"><i class="fa-solid fa-wind mr-1 text-sky-600"></i>ความเร็วลม</div><div class="text-sm font-extrabold mt-0.5">${fmtNum(wind)} กม./ชม.</div><div class="text-[9px] text-slate-400">กระโชก ${fmtNum(gust)} กม./ชม.</div></div><div class="metric-card"><div class="text-[9px] text-slate-500"><i class="fa-solid fa-sun mr-1 text-amber-500"></i>UV สูงสุด</div><div class="text-sm font-extrabold mt-0.5">${fmtNum(uv)}</div><div class="text-[9px] text-slate-400">${Number(uv) >= 8 ? 'สูงมาก' : Number(uv) >= 6 ? 'สูง' : 'ปกติ'}</div></div><div class="metric-card"><div class="text-[9px] text-slate-500"><i class="fa-regular fa-clock mr-1 text-orange-500"></i>พระอาทิตย์</div><div class="text-xs font-extrabold mt-0.5">${sunrise} – ${sunset}</div><div class="text-[9px] text-slate-400">ขึ้น / ตก</div></div></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">${operationAdviceCard(advice.spray, 'พ่นยา / ฮอร์โมน', 'fa-spray-can')}${operationAdviceCard(advice.fertilizer, 'หว่านปุ๋ย', 'fa-seedling')}</div><div class="mt-3 rounded-xl p-3 ${advice.badge}"><div class="flex items-center gap-2 text-[10px] font-black mb-1.5"><i class="fa-solid fa-lightbulb"></i>คำแนะนำเพิ่มเติม</div>${advice.tips.map((t) => `<div class="text-[10px] leading-relaxed mb-1 last:mb-0"><b>${escapeHTML(t.title)}:</b> ${escapeHTML(t.text)}</div>`).join('')}</div></article>`;
  });
  box.innerHTML = html + '<p class="text-[10px] text-slate-500 leading-relaxed px-1">หมายเหตุ: ประเมินจากแบบจำลองพยากรณ์รายวัน ไม่ใช่ข้อมูลอากาศวัดที่แปลงแบบเรียลไทม์ ต้องตรวจสภาพจริงและฉลากสารเคมีเสมอ</p>';
}

async function refreshWeatherForecast(force = false) {
  const loc = weatherCoordinates();
  if (!loc.pinned) {
    weatherData = null;
    weatherRequestedKey = '';
    weatherFetchBusy = false;
    updateWeatherSummary();
    renderWeatherForecastModal();
    refreshSatelliteSurfaceData(false);
    return;
  }
  const key = `${loc.lat.toFixed(4)},${loc.lng.toFixed(4)}`;
  if (weatherFetchBusy) return;
  if (!force && weatherRequestedKey === key && weatherData) {
    updateWeatherSummary();
    return;
  }
  weatherRequestedKey = key;
  weatherFetchBusy = true;
  const box = document.getElementById('weatherForecastModalList');
  if (box) box.innerHTML = '<div class="text-xs text-slate-500 py-8 text-center"><i class="fa-solid fa-spinner fa-spin text-2xl mb-3 block text-emerald-600"></i>กำลังโหลดพยากรณ์อากาศรายวัน...</div>';
  try {
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.searchParams.set('latitude', String(loc.lat));
    url.searchParams.set('longitude', String(loc.lng));
    url.searchParams.set('current', 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,shortwave_radiation');
    url.searchParams.set('hourly', 'temperature_2m,precipitation,precipitation_probability,weather_code,wind_speed_10m,shortwave_radiation');
    url.searchParams.set('daily', 'weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,uv_index_max,shortwave_radiation_sum,sunrise,sunset');
    url.searchParams.set('timezone', 'Asia/Bangkok');
    url.searchParams.set('forecast_days', '7');

    let res = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      res = await fetch(url.toString(), { cache: 'no-store' });
      if (res.ok) break;
      if (res.status !== 503 || attempt === 2) throw new Error('Weather API HTTP ' + res.status);
      await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
    }
    if (!res || !res.ok) throw new Error('Weather API request failed');
    const data = await res.json();
    if (!data.current || !data.daily?.time) throw new Error('Forecast data missing');
    const now = weatherCoordinates();
    const nowKey = now.pinned ? `${now.lat.toFixed(4)},${now.lng.toFixed(4)}` : '';
    if (nowKey === key) {
      weatherData = data;
      updateWeatherSummary();
      renderWeatherForecastModal();
    }
  } catch (err) {
    console.warn('Weather forecast failed:', err);
    const now = weatherCoordinates();
    const nowKey = now.pinned ? `${now.lat.toFixed(4)},${now.lng.toFixed(4)}` : '';
    if (nowKey === key) {
      weatherData = null;
      updateWeatherSummary();
      if (box) box.innerHTML = '<div class="text-xs text-slate-500 py-8 text-center"><i class="fa-solid fa-cloud-bolt text-2xl mb-2 block text-amber-500"></i>ดึงพยากรณ์ไม่สำเร็จ กดปุ่มอัปเดตเพื่อลองใหม่อีกครั้ง</div>';
    }
  } finally {
    weatherFetchBusy = false;
    refreshSatelliteSurfaceData(false);
    const now = weatherCoordinates();
    const nowKey = now.pinned ? `${now.lat.toFixed(4)},${now.lng.toFixed(4)}` : '';
    if (nowKey !== weatherRequestedKey && now.pinned) {
      weatherRequestedKey = '';
      refreshWeatherForecast(false);
    }
  }
}

// ============================================================================
// Dashboard & Checklist
// ============================================================================
function toggleStage(id) {
  const el = document.getElementById('stage_' + id);
  const ic = document.getElementById('stageIcon_' + id);
  if (!el) return;
  const hide = el.classList.toggle('hidden');
  if (hide) openStages.delete(id);
  else openStages.add(id);
  if (ic) ic.className = 'fa-solid fa-chevron-' + (hide ? 'down' : 'up') + ' text-[10px] text-slate-400 ml-2';
}

function toggleAutoMode() {
  const p = getP();
  if (!p) return;
  p.autoMode = document.getElementById('autoModeToggle').checked;
  save();
}

function setCustomDate(e, taskId) {
  const p = getP();
  if (!p) return;
  p.customDates[taskId] = e.target.value;
  save();
}

function rateRange(min, max, rai) {
  return `${fmtNum(min, 1)}–${fmtNum(max, 1)} กก./ไร่ (รวม ${fmtNum(min * rai, 1)}–${fmtNum(max * rai, 1)} กก. สำหรับ ${fmtNum(rai, 2)} ไร่)`;
}

function getFertilizerPlan(p, rai) {
  const sensitivity = RICE_SENSITIVITY[p.variety] || 'unknown';
  const soil = p.soilType || 'unknown';
  const sLabel = sensitivity === 'sensitive' ? 'ไวต่อช่วงแสง' : sensitivity === 'insensitive' ? 'ไม่ไวต่อช่วงแสง' : 'ยังไม่ยืนยันกลุ่มความไวต่อช่วงแสง';
  const sensitiveBase = [20, 25], insensitiveBase = [25, 35], sensitiveUrea = [5, 10], insensitiveUrea = [10, 15];
  const mainSoilText = soil === 'clay' ? 'ดินเหนียว / ร่วนเหนียว' : soil === 'sandy' ? 'ดินร่วน / ร่วนทราย / ทราย' : 'ยังไม่ระบุชนิดดิน';
  const buildBase = (kind, min, max) => {
    const formula = kind === 'clay' ? '16-20-0 หรือ 18-22-0 หรือ 20-20-0' : '16-16-8 หรือสูตรที่เหมาะกับผลวิเคราะห์ดิน';
    return `${kind === 'clay' ? 'ดินเหนียว/ร่วนเหนียว' : 'ดินร่วน/ทราย'}: ${formula} อัตรา ${rateRange(min, max, rai)}`;
  };
  let baseInfo = '';
  if (soil === 'clay' || soil === 'sandy') {
    const rate = sensitivity === 'sensitive' ? sensitiveBase : sensitivity === 'insensitive' ? insensitiveBase : null;
    baseInfo = rate ? buildBase(soil, rate[0], rate[1]) : `${buildBase(soil, 20, 25)} หากพันธุ์ไวต่อช่วงแสง; ${buildBase(soil, 25, 35)} หากพันธุ์ไม่ไวต่อช่วงแสง`;
  } else {
    baseInfo = sensitivity === 'sensitive'
      ? `${buildBase('clay', 20, 25)}\n${buildBase('sandy', 20, 25)}`
      : sensitivity === 'insensitive'
        ? `${buildBase('clay', 25, 35)}\n${buildBase('sandy', 25, 35)}`
        : `${buildBase('clay', 20, 25)} หากพันธุ์ไวต่อช่วงแสง หรือ ${buildBase('clay', 25, 35)} หากไม่ไวต่อช่วงแสง\n${buildBase('sandy', 20, 25)} หากพันธุ์ไวต่อช่วงแสง หรือ ${buildBase('sandy', 25, 35)} หากไม่ไวต่อช่วงแสง`;
    baseInfo += '\nชนิดดินยังไม่ทราบ: เลือกชนิดดินในเมนูตั้งค่าเพื่อให้สูตรแคบลง';
  }
  const ureaInfo = sensitivity === 'sensitive'
    ? `ยูเรีย 46-0-0 อัตรา ${rateRange(5, 10, rai)}`
    : sensitivity === 'insensitive'
      ? `ยูเรีย 46-0-0 อัตรา ${rateRange(10, 15, rai)}`
      : `ถ้าพันธุ์ไวต่อช่วงแสง: ยูเรีย 46-0-0 ${rateRange(5, 10, rai)}\nถ้าไม่ไวต่อช่วงแสง: ยูเรีย 46-0-0 ${rateRange(10, 15, rai)}`;
  const tillerInfo = sensitivity === 'insensitive'
    ? 'รอบนี้เป็นการประเมิน ไม่ใช่คำสั่งให้ใส่ยูเรียทุกแปลง ให้ดูสีใบ จำนวนหน่อ ปุ๋ยที่ใส่แล้ว และผลวิเคราะห์ดินก่อน หากแบ่งใส่ให้หักยอดออกจากแผนรวม'
    : sensitivity === 'sensitive'
      ? 'โดยทั่วไปแนวทางพื้นฐานของพันธุ์ไวต่อช่วงแสงให้ปุ๋ยตามระยะหลัก ไม่เพิ่มยูเรียรอบแตกกอโดยอัตโนมัติ'
      : 'กลุ่มพันธุ์ยังไม่ยืนยัน: ตรวจสอบกลุ่มพันธุ์และประเมินความต้องการธาตุอาหารก่อน';
  const seasonUreaInfo = sensitivity === 'sensitive'
    ? `ยูเรีย 46-0-0 สำหรับรอบปุ๋ยครั้งที่ 2 (พันธุ์ไวต่อช่วงแสง): ${rateRange(5, 10, rai)} ใส่ที่ระยะกำเนิดช่อดอกหรือประมาณ 25–30 วันก่อนออกดอก`
    : sensitivity === 'insensitive'
      ? `ยูเรีย 46-0-0 สำหรับรอบปุ๋ยครั้งที่ 2 (พันธุ์ไม่ไวต่อช่วงแสง): ${rateRange(10, 15, rai)} ใส่ที่ระยะกำเนิดช่อดอกหรือประมาณ 25–30 วันก่อนออกดอก`
      : `รอบปุ๋ยครั้งที่ 2: ถ้าไวต่อช่วงแสง ${rateRange(5, 10, rai)}; ถ้าไม่ไวต่อช่วงแสง ${rateRange(10, 15, rai)}`;
  return { sensitivity, sLabel, soilLabel: mainSoilText, baseInfo, ureaInfo, tillerInfo, seasonUreaInfo };
}

function addReferenceInfo() {
  return 'แนวทางอ้างอิง: Rice Knowledge Bank กรมการข้าว การคำนวณนี้เป็นอัตราเบื้องต้น ไม่แทนผลวิเคราะห์ดินและคำแนะนำเจ้าหน้าที่';
}

function buildPlotStages(p) {
  const v = RICE_V[p.variety] || { name: 'ไม่ระบุ', days: 120 };
  const rai = totalRai(p);
  const fert = getFertilizerPlan(p, rai);
  const topdressDay = Math.max(35, v.days - 55);
  return [
    {
      id: 's-1', start: -15, end: 0, title: 'เตรียมแปลงก่อนหว่าน (-15 ถึง 0 วัน)',
      tasks: [
        { i: 's-1_0', d: -14, t: 'ไถดะพลิกดิน ตาก 7-10 วัน', info: 'เตรียมดินและจัดการวัชพืชก่อนปลูกตามสภาพแปลง' },
        { i: 's-1_1', d: -3, t: 'ไถแปร/ปรับระดับแปลง', info: 'ตรวจคันนาและทางระบายน้ำ เพื่อให้ควบคุมน้ำได้ทั่วแปลง' },
        { i: 's-1_2', d: 0, t: `หว่านเมล็ดพันธุ์ <span class="text-emerald-600 dark:text-emerald-400 font-bold ml-1">รวม ${Math.ceil(rai * 25)} กก.</span> <span class="text-[10px] text-slate-400 font-normal">(ตัวอย่าง 25 กก./ไร่ ปรับตามวิธีปลูก)</span>`, info: 'อัตราเมล็ดเป็นตัวอย่าง ต้องปรับตามพันธุ์ วิธีปลูก และคำแนะนำเมล็ดพันธุ์' },
      ],
    },
    {
      id: 's0', start: 1, end: 12, title: 'คุมวัชพืชก่อนงอกและตรวจการตั้งตัว (1–12 วัน)',
      tasks: [
        { i: 's0_0', d: 2, t: 'ตรวจการงอกและความชื้นหลังหว่าน', info: 'สำรวจต้นข้าวและวัชพืชก่อนเลือกสารใด ๆ' },
        { i: 's0_preherb', d: 4, t: 'พิจารณายาคุมวัชพืชก่อนงอก (ไม่ใช้ทุกแปลง)', info: 'ตัวอย่างสารที่ใช้ในนาข้าวบางระบบ ได้แก่ บิวทาคลอร์ เพรททิลาคลอร์ หรืออ๊อกซาไดอะซอน ต้องเลือกเฉพาะผลิตภัณฑ์ที่ขึ้นทะเบียนกับข้าวและตรงฉลาก หากเลยระยะที่กำหนดให้ข้าม' },
        { i: 's0_2', d: 10, t: 'ตรวจผลการคุมหญ้า', info: 'ดูชนิดและจำนวนวัชพืชที่เหลือ หากข้าวเครียดหรือมีน้ำไม่เหมาะสม ให้ปรึกษาเจ้าหน้าที่ก่อนใช้สารเพิ่ม' },
      ],
    },
    {
      id: 's1', start: 13, end: 39, title: 'ต้นกล้า จัดการวัชพืช และปุ๋ยครั้งที่ 1',
      tasks: [
        { i: 's1_0', d: 16, t: 'ตรวจระดับน้ำและความชื้นในแปลง', info: 'ปรับระดับน้ำตามระบบปลูก หลีกเลี่ยงน้ำไหลออกที่อาจพาวัชพืชหรือสารไปยังพื้นที่ข้างเคียง' },
        { i: 's1_postherb', d: 20, t: 'สำรวจวัชพืชหลังงอกและเลือกวิธีจัดการ', info: 'ระบุชนิดวัชพืช (ใบแคบ/ใบกว้าง/กก) ก่อนเลือกสาร ใช้เฉพาะผลิตภัณฑ์ที่ขึ้นทะเบียนกับข้าวและตรงฉลาก ระวัง 2,4-D/MCPA หากใช้ผิดช่วงอาจกระทบต้นข้าว' },
        { i: 'fert_base', d: 30, t: 'ปุ๋ยครั้งที่ 1: ปุ๋ยรองพื้นหลังข้าวงอก', info: `พันธุ์ที่กรอก: ${v.name} (${fert.sLabel})\nชนิดดิน: ${fert.soilLabel}\n${fert.baseInfo}\nเวลา: หลังข้าวงอกราว 20–30 วัน\n${addReferenceInfo()}\nเลือกสูตรใดสูตรหนึ่งต่อรอบ ไม่ใส่ทุกสูตรรวมกัน` },
      ],
    },
    {
      id: 's2', start: 25, end: 50, title: 'ระยะแตกกอ ตรวจปุ๋ย ฮอร์โมน และโรค',
      tasks: [
        { i: 's2_0', d: 30, t: 'ตรวจระดับน้ำและการแตกกอ', info: 'สังเกตสีใบ จำนวนหน่อ วัชพืชและความสม่ำเสมอของแปลงก่อนตัดสินใจเพิ่มธาตุอาหาร' },
        { i: 'fert_tiller', d: 40, t: 'ประเมินปุ๋ยยูเรียรอบแตกกอ (ใช้แผ่นเทียบสีใบ LCC)', info: `${fert.tillerInfo}\nหากใบเขียวเข้ม แตกกอดี หรือเพิ่งใส่ไนโตรเจนไปแล้ว ไม่ต้องใส่ซ้ำตามปฏิทิน` },
        { i: 's2_hormone', d: 32, t: 'ฮอร์โมน/สารเสริมทางใบ (ทางเลือก ไม่จำเป็นต้องใช้)', info: 'หากต้องการใช้ เลือกผลิตภัณฑ์ที่ฉลากระบุใช้กับข้าวได้ เป็นเพียงสารเสริม ไม่ทดแทนปุ๋ยหลัก ห้ามผสมกับยาฆ่าหญ้าถ้าฉลากไม่รองรับ' },
        { i: 's2_disease', d: 35, t: 'สำรวจโรคไหม้และแมลงทุก 5–7 วัน', info: 'ตรวจใบและโคนกอ แผลโรคไหม้คล้ายรูปตา/กระสวย ระวังแปลงปลูกแน่นและใส่ไนโตรเจนสูง หากสงสัยให้ยืนยันโรคก่อนใช้สาร ไม่พ่นป้องกันเป็นกิจวัตร' },
      ],
    },
    {
      id: 's3', start: 40, end: v.days, title: 'กำเนิดช่อดอก ตั้งท้อง และรับรวง',
      tasks: [
        { i: 's3_0', d: Math.max(40, topdressDay - 10), t: 'ตรวจระยะกำเนิดช่อดอก/ตั้งท้อง', info: 'ดูระยะจริงของต้นข้าว ระยะนี้สำคัญกว่าวันที่คำนวณ โดยเฉพาะพันธุ์ไวต่อช่วงแสง' },
        { i: 'fert_urea_pi', d: topdressDay, t: 'ปุ๋ยยูเรียรอบกำเนิดช่อดอก — ประมาณก่อนออกดอก 25–30 วัน', info: `พันธุ์ที่กรอก: ${v.name} (${fert.sLabel})\n${fert.ureaInfo}\n${fert.seasonUreaInfo}\n${addReferenceInfo()}\nใส่เมื่อข้าวต้องการเท่านั้น ห้ามใส่ซ้ำหากเพิ่งใส่ไนโตรเจนหรือใบเขียวเข้ม` },
        { i: 's3_hormone', d: Math.max(40, topdressDay - 5), t: 'ตรวจความจำเป็นก่อนใช้ฮอร์โมนหรือสารเสริม', info: 'ไม่แนะนำให้พ่นฮอร์โมนเป็นกิจวัตรในระยะตั้งท้อง/ออกรวง เน้นน้ำและธาตุอาหารตามความจำเป็น' },
        { i: 's3_2', d: Math.max(45, topdressDay), t: 'ตรวจโรคใบ/คอรวงและแมลง', info: 'สำรวจแปลงต่อเนื่อง หากมีอาการโรคให้ระบุสาเหตุและปรึกษาเจ้าหน้าที่ ยึดระยะเว้นก่อนเก็บเกี่ยวบนฉลาก' },
        { i: 's3_water', d: Math.max(45, v.days - 15), t: 'จัดการน้ำก่อนเก็บเกี่ยว', info: 'ระบายน้ำตามสภาพดิน ฝน และกำหนดเก็บเกี่ยว ไม่ปล่อยให้น้ำไหลปนสารหรือปุ๋ยลงแหล่งน้ำ' },
      ],
    },
    {
      id: 's4', start: Math.max(60, v.days - 25), end: v.days + 5, title: `สุกแก่และเก็บเกี่ยว (ประมาณ ${Math.max(60, v.days - 25)}–${v.days} วัน)`,
      tasks: [
        { i: 's4_0', d: Math.max(60, v.days - 15), t: 'วางแผนระบายน้ำก่อนเก็บเกี่ยว', info: 'ประเมินความสุกแก่และความชื้นจริงของเมล็ด วันตามพันธุ์เป็นเพียงค่าโดยประมาณ' },
        { i: 's4_1', d: v.days, t: 'ประเมินความสุกแก่และเก็บเกี่ยวผลผลิต', info: 'ตรวจรวง ความสุกแก่ ความชื้น และนัดรถเกี่ยวตามสภาพแปลง' },
      ],
    },
  ];
}

function renderDashboard() {
  const p = getP();
  if (!p) {
    updateMapStatus();
    updateWeatherSummary();
    return;
  }
  const v = RICE_V[p.variety] || { name: 'ไม่ระบุ', days: 120 };
  const rai = totalRai();
  document.getElementById('dashPlotName').innerText = p.name;
  document.getElementById('dashPlotDetail').innerText = `${v.name} · ${p.rai} ไร่ ${p.ngan} งาน ${p.wah} ตร.ว. (${fmtNum(rai, 2)} ไร่)`;

  const pinPill = document.getElementById('dashHeroPinPill');
  if (pinPill) {
    const hasBoundary = Array.isArray(p.boundaryPoints) && p.boundaryPoints.length >= 3;
    const pinned = isPlotPinned(p);
    pinPill.innerHTML = hasBoundary
      ? '<i class="fa-solid fa-draw-polygon mr-1"></i>ตีขอบแปลงแล้ว'
      : pinned
        ? '<i class="fa-solid fa-location-dot mr-1"></i>ปักหมุดแล้ว'
        : '<i class="fa-solid fa-location-crosshairs mr-1"></i>ยังไม่ปักหมุด';
  }

  const sow = new Date(p.sowDate + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const age = Math.floor((today - sow) / 86400000);
  const valid = Math.max(0, age);
  const pct = Math.min(100, (valid / v.days) * 100);
  const remaining = Math.max(0, v.days - valid);

  document.getElementById('dashPlotAge').innerText = valid;
  document.getElementById('dashPlotTotal').innerText = v.days;
  document.getElementById('dashPlotProgress').style.width = pct + '%';
  document.getElementById('autoModeToggle').checked = !!p.autoMode;
  document.getElementById('autoModeLabel').innerText = p.autoMode ? 'โหมดออโต้' : 'กำหนดวันเอง';

  const stages = buildPlotStages(p);

  let html = '';
  let next = null;
  let totalTasks = 0;
  let doneTasks = 0;

  stages.forEach((s) => {
    const done = s.tasks.every((t) => p.tasks[t.i]);
    const due = age >= s.start && age <= s.end;
    const open = openStages.has(s.id);
    const wrap = due
      ? 'border-2 border-amber-400/80 dark:border-amber-600/70 bg-amber-50/50 dark:bg-amber-900/10'
      : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50';
    const badge = done
      ? '<span class="text-emerald-600 dark:text-emerald-400 font-bold text-[10px]"><i class="fa-solid fa-circle-check mr-1"></i>เสร็จครบ</span>'
      : due
        ? '<span class="text-amber-700 dark:text-amber-300 font-black text-[10px] bg-amber-100 dark:bg-amber-900/40 px-2 py-0.5 rounded-full">ถึงรอบงาน</span>'
        : '<span class="text-slate-400 font-bold text-[10px]">รอเวลา</span>';

    let tasks = '';
    s.tasks.forEach((t) => {
      totalTasks++;
      const checked = !!p.tasks[t.i];
      if (checked) doneTasks++;
      let d = addD(p.sowDate, t.d);
      if (!p.autoMode && p.customDates[t.i]) d = new Date(p.customDates[t.i] + 'T00:00:00');
      const iso = dateISO(d);
      if (!checked && !next) next = { title: t.t.replace(/<[^>]*>/g, ''), date: d, late: d < today, today: d.getTime() === today.getTime() };
      const dateUI = p.autoMode
        ? `<span class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold mr-1 mb-1 ${due ? 'text-amber-800 bg-amber-100 dark:bg-amber-900/40 dark:text-amber-200' : 'text-slate-500 bg-slate-100 dark:bg-slate-700 dark:text-slate-300'}"><i class="fa-regular fa-calendar mr-1"></i>${fmtD(d)}</span>`
        : `<input type="date" onchange="setCustomDate(event,'${t.i}')" value="${iso}" class="text-[10px] bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md px-1.5 py-0.5 mr-1 mb-1">`;
      tasks += `<div class="flex items-start gap-3 p-3 hover:bg-slate-50/70 dark:hover:bg-slate-700/20 rounded-xl transition"><input type="checkbox" ${checked ? 'checked' : ''} onchange="getP().tasks['${t.i}']=this.checked;save()" class="w-5 h-5 mt-0.5 accent-emerald-600 flex-shrink-0 cursor-pointer"><div class="flex-1 min-w-0 text-xs font-medium leading-relaxed"><div class="mb-1">${dateUI}</div><div class="${checked ? 'line-through text-slate-400' : ''}">${t.t}</div>${t.info ? `<div class="mt-1.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/60 p-2.5 text-[10px] leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-line">${escapeHTML(t.info)}</div>` : ''}</div></div>`;
    });

    html += `<div class="rounded-2xl overflow-hidden ${wrap}"><div onclick="toggleStage('${s.id}')" class="px-3.5 py-3 flex justify-between items-center cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition"><div class="font-bold text-xs">${s.title}</div><div class="flex items-center shrink-0 ml-2">${badge}<i id="stageIcon_${s.id}" class="fa-solid fa-chevron-${open ? 'up' : 'down'} text-[10px] text-slate-400 ml-2"></i></div></div><div id="stage_${s.id}" class="${open ? '' : 'hidden'} p-1.5 border-t border-slate-100 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700/60">${tasks}</div></div>`;
  });

  document.getElementById('checklistTimeline').innerHTML = html;
  const donePct = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;
  document.getElementById('dashProgressLabel').textContent = `${donePct}%`;
  document.getElementById('dashTaskProgressBar').style.width = donePct + '%';
  document.getElementById('dashTasksCompleted').textContent = `${doneTasks}/${totalTasks} งาน`;
  document.getElementById('dashDaysToHarvest').textContent = remaining === 0 ? 'ถึงรอบ' : remaining;
  document.getElementById('dashPinnedPlots').textContent = state.plots.filter((pl) => isPlotPinned(pl)).length;

  const box = document.getElementById('upNextWidget');
  if (next) {
    box.classList.remove('hidden');
    document.getElementById('upNextTitle').innerText = next.title;
    document.getElementById('upNextDate').innerText = (next.late ? 'เลยกำหนด: ' : next.today ? 'กำหนดวันนี้: ' : 'กำหนด: ') + fmtD(next.date);
    box.className = 'cursor-pointer relative overflow-hidden rounded-2xl shadow-sm p-4 flex items-center hover:opacity-95 transition ' + (
      (next.late || next.today)
        ? 'bg-gradient-to-r from-rose-600 to-amber-600'
        : 'bg-gradient-to-r from-emerald-600 to-teal-700'
    );
  } else {
    box.classList.add('hidden');
  }

  updateMapStatus();
  updateWeatherSummary();
  renderDashboardScoutingAlert();
  updateNotificationStatusUI();
  checkAndFireDailyNotifications(next);
}

// ============================================================================
// Satellite Map, Pinning, Measuring, Boundary Drawing & NDVI Layer
// ============================================================================
function initPlotMap() {
  if (!window.L || plotMap || !document.getElementById('plotMap')) return;
  // Use SVG renderer (preferCanvas: false) so polygons/lines are real DOM nodes
  // and never leave ghost artifacts on an HTML5 canvas after clearLayers().
  plotMap = L.map('plotMap', {
    scrollWheelZoom: false,
    doubleClickZoom: false,
    preferCanvas: false,
    zoomControl: true,
  }).setView([15.0, 101.0], 6);

  plotMap.createPane('ndviPane');
  plotMap.getPane('ndviPane').style.zIndex = 350;

  streetTileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
  });
  satelliteTileLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19,
    attribution: 'Tiles &copy; Esri, Maxar, Earthstar Geographics',
  });
  satelliteLabelsLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19,
    opacity: 1,
    attribution: 'Labels &copy; Esri',
  });

  satelliteTileLayer.addTo(plotMap);
  if (document.getElementById('mapVillageLabelsToggle')?.checked !== false) {
    satelliteLabelsLayer.addTo(plotMap);
  }
  activeMapBase = 'satellite';
  mapMarkers = L.featureGroup().addTo(plotMap);
  mapDrawLayer = L.featureGroup().addTo(plotMap);
  L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(plotMap);

  plotMap.on('click', (e) => handlePlotMapClick(e.latlng));
  plotMap.whenReady(() => {
    plotMap.invalidateSize();
    plotMap.scrollWheelZoom.disable();
  });

  renderMapMarkers(false);
  updateMapToolsUI();
  setTimeout(() => plotMap.invalidateSize(), 200);
}

function updateMapViewButtons() {
  const f = document.getElementById('mapFocusBtn');
  const a = document.getElementById('mapAllBtn');
  if (f) f.classList.toggle('map-tool-active', !mapViewAll);
  if (a) a.classList.toggle('map-tool-active', mapViewAll);
}

function focusCurrentPlot() {
  mapViewAll = false;
  renderMapMarkers(true);
}

function showAllPlots() {
  mapViewAll = true;
  renderMapMarkers(true);
}

function toggleVillageLabels(enabled) {
  if (!plotMap || !satelliteLabelsLayer) return;
  if (enabled && activeMapBase === 'satellite') {
    satelliteLabelsLayer.addTo(plotMap);
    satelliteLabelsLayer.bringToFront();
  } else if (plotMap.hasLayer(satelliteLabelsLayer)) {
    plotMap.removeLayer(satelliteLabelsLayer);
  }
  if (mapMarkers) mapMarkers.bringToFront();
  if (mapDrawLayer) mapDrawLayer.bringToFront();
}

function switchMapBase(which) {
  if (!plotMap || !streetTileLayer || !satelliteTileLayer) return;
  activeMapBase = which === 'street' ? 'street' : 'satellite';
  [streetTileLayer, satelliteTileLayer, satelliteLabelsLayer].forEach((layer) => {
    if (layer && plotMap.hasLayer(layer)) plotMap.removeLayer(layer);
  });
  (activeMapBase === 'street' ? streetTileLayer : satelliteTileLayer).addTo(plotMap);
  const labelsToggle = document.getElementById('mapVillageLabelsToggle');
  if (activeMapBase === 'satellite' && satelliteLabelsLayer && labelsToggle?.checked !== false) {
    satelliteLabelsLayer.addTo(plotMap);
  }
  if (mapMarkers) mapMarkers.bringToFront();
  if (mapDrawLayer) mapDrawLayer.bringToFront();
  const select = document.getElementById('mapBaseSelect');
  if (select) select.value = activeMapBase;
  setTimeout(() => plotMap.invalidateSize(), 80);
}

function toggleMapVisibility() {
  const content = document.getElementById('mapContent');
  const btn = document.getElementById('mapContentToggleBtn');
  mapContentCollapsed = !mapContentCollapsed;
  content.classList.toggle('hidden', mapContentCollapsed);
  if (btn) btn.innerHTML = mapContentCollapsed ? '<i class="fa-solid fa-chevron-down mr-1"></i>แสดงแผนที่' : '<i class="fa-solid fa-chevron-up mr-1"></i>ซ่อนแผนที่';
  if (!mapContentCollapsed && plotMap) setTimeout(() => plotMap.invalidateSize(), 120);
}

function setMapToolsCollapsed(collapsed) {
  mapToolsCollapsed = Boolean(collapsed);
  const tools = document.getElementById('mapToolbar');
  const btn = document.getElementById('mapToolsToggleBtn');
  if (tools) tools.classList.toggle('hidden', mapToolsCollapsed);
  if (btn) btn.innerHTML = mapToolsCollapsed ? '<i class="fa-solid fa-sliders mr-1"></i>แสดงเครื่องมือ / GPS' : '<i class="fa-solid fa-sliders mr-1"></i>ซ่อนเครื่องมือ';
  if (!mapToolsCollapsed && plotMap) setTimeout(() => plotMap.invalidateSize(), 80);
}

function toggleMapTools() {
  setMapToolsCollapsed(!mapToolsCollapsed);
}

function setMapMode(mode) {
  if (!['pin', 'distance', 'area', 'boundary'].includes(mode)) mode = 'pin';
  mapMode = mode;
  mapMeasurePoints = [];
  if (mapDrawLayer) mapDrawLayer.clearLayers();
  const label = document.getElementById('mapMeasureResult');
  if (label) label.textContent = mode === 'boundary' ? 'แตะจุดมุมแปลงอย่างน้อย 3 จุด แล้วกด “เสร็จสิ้น”' : 'ยังไม่มีการวัดระยะหรือพื้นที่';
  const note = document.getElementById('mapMeasureNote');
  if (note) {
    const p = getP();
    const hasOld = p && Array.isArray(p.boundaryPoints) && p.boundaryPoints.length >= 3;
    note.textContent = mode === 'boundary' && hasOld
      ? 'เส้นประสีเทาคือขอบแปลงเดิม เมื่อวาดใหม่ครบแล้วกด “เสร็จสิ้น” ระบบจะบันทึกทับขอบเดิมทันที (หรือกด “ลบขอบแปลงเดิม” เพื่อล้างออก)'
      : 'วาดแนวตามขอบแปลงให้ใกล้เคียงที่สุด ผลเป็นค่าประมาณจากแผนที่ ไม่ใช่การรังวัดทางกฎหมาย';
  }
  renderMapMarkers(false);
  updateMapToolsUI();
}

function updateMapToolsUI() {
  const p = getP();
  const plotName = p ? p.name : 'แปลงนา';
  const hasSavedBoundary = Boolean(p && Array.isArray(p.boundaryPoints) && p.boundaryPoints.length > 0);
  const label = document.getElementById('mapModeLabel');
  const instruction = document.getElementById('mapInstruction');
  const map = {
    pin: { label: 'โหมดปักหมุด', instruction: `แตะบนแผนที่เพื่อบันทึกพิกัดให้แปลง “${plotName}”`, btn: 'mapModePinBtn' },
    distance: { label: 'โหมดวัดระยะ', instruction: 'คลิกจุดตามแนวคันนาที่ต้องการวัด แล้วกด “เสร็จสิ้น”', btn: 'mapModeDistanceBtn' },
    area: { label: 'โหมดวัดพื้นที่ชั่วคราว', instruction: 'คลิกอย่างน้อย 3 จุดเพื่อคำนวณพื้นที่ชั่วคราว แล้วกด “เสร็จสิ้น”', btn: 'mapModeAreaBtn' },
    boundary: {
      label: 'โหมดตีขอบแปลง',
      instruction: hasSavedBoundary
        ? 'กำลังตีขอบใหม่ทับของเดิม: คลิกวนตามขอบแปลงอย่างน้อย 3 จุด แล้วกด “เสร็จสิ้น” (เส้นประ = ขอบเดิม)'
        : 'คลิกวนตามขอบแปลงนาจริงอย่างน้อย 3 จุด แล้วกด “เสร็จสิ้น” เพื่อบันทึกขอบเขตถาวร',
      btn: 'mapModeBoundaryBtn',
    },
  };
  const m = map[mapMode] || map.pin;
  if (label) label.textContent = m.label;
  if (instruction) instruction.textContent = m.instruction;
  ['mapModePinBtn', 'mapModeDistanceBtn', 'mapModeAreaBtn', 'mapModeBoundaryBtn'].forEach((id) => {
    const b = document.getElementById(id);
    if (b) b.classList.toggle('map-tool-active', id === m.btn);
  });
  const count = document.getElementById('mapMeasurePoints');
  if (count) count.textContent = `${mapMeasurePoints.length} จุด`;

  const quickDelBtn = document.getElementById('mapQuickDeleteBoundaryBtn');
  if (quickDelBtn) quickDelBtn.classList.toggle('hidden', !hasSavedBoundary);
}

function handlePlotMapClick(latlng) {
  if (!currentUser || !getP()) return;
  if (mapMode === 'pin') {
    setCurrentPlotLocation(latlng.lat, latlng.lng);
    return;
  }
  mapMeasurePoints.push(L.latLng(latlng.lat, latlng.lng));
  redrawMapMeasurement();
  updateMapToolsUI();
}

function calcDistanceMeters(points) {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += points[i - 1].distanceTo(points[i]);
  return total;
}

function calcPolygonAreaSqm(points) {
  if (points.length < 3) return 0;
  const R = 6378137;
  const rad = Math.PI / 180;
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    sum += (b.lng - a.lng) * rad * (2 + Math.sin(a.lat * rad) + Math.sin(b.lat * rad));
  }
  return Math.abs(sum * R * R / 2);
}

function formatDistance(m) {
  return m >= 1000
    ? `${(m / 1000).toLocaleString('th-TH', { maximumFractionDigits: 3 })} กม. (${Math.round(m).toLocaleString('th-TH')} ม.)`
    : `${m.toLocaleString('th-TH', { maximumFractionDigits: 1 })} เมตร`;
}

function formatArea(sqm) {
  const rai = Math.floor(sqm / 1600);
  const rem = sqm - rai * 1600;
  const ngan = Math.floor(rem / 400);
  const wah = (rem - ngan * 400) / 4;
  return `${sqm.toLocaleString('th-TH', { maximumFractionDigits: 1 })} ตร.ม. · ${rai} ไร่ ${ngan} งาน ${wah.toLocaleString('th-TH', { maximumFractionDigits: 1 })} ตร.ว. (${(sqm / 1600).toLocaleString('th-TH', { maximumFractionDigits: 3 })} ไร่)`;
}

function redrawMapMeasurement() {
  if (!mapDrawLayer || !window.L) return;
  mapDrawLayer.clearLayers();
  const pts = mapMeasurePoints;
  if (!pts.length) {
    const r = document.getElementById('mapMeasureResult');
    if (r) r.textContent = 'ยังไม่มีการวัดระยะหรือพื้นที่';
    return;
  }
  pts.forEach((pt, i) => {
    L.circleMarker(pt, {
      radius: 6,
      color: '#ffffff',
      weight: 2,
      fillColor: (mapMode === 'area' || mapMode === 'boundary') ? '#f59e0b' : '#10b981',
      fillOpacity: 1,
    }).bindTooltip(`จุด ${i + 1}`).addTo(mapDrawLayer);
  });

  if (mapMode === 'distance') {
    if (pts.length > 1) L.polyline(pts, { color: '#3b82f6', weight: 4, dashArray: '7 5' }).addTo(mapDrawLayer);
    const m = calcDistanceMeters(pts);
    document.getElementById('mapMeasureResult').textContent = pts.length < 2 ? 'เลือกจุดที่ 2 เพื่อเริ่มวัดระยะ' : formatDistance(m);
    document.getElementById('mapMeasureNote').textContent = 'ระยะรวมตามแนวเส้นที่คลิก เพิ่มจุดได้หลายจุดเพื่อวัดแนวคันนา';
  } else if (mapMode === 'area' || mapMode === 'boundary') {
    const isBoundary = mapMode === 'boundary';
    const color = isBoundary ? '#15803d' : '#d97706';
    if (pts.length >= 3) {
      L.polygon(pts, { color, weight: 3, fillColor: isBoundary ? '#4ade80' : '#fcd34d', fillOpacity: 0.18 }).addTo(mapDrawLayer);
      const sqmNow = calcPolygonAreaSqm(pts);
      const big = sqmNow / 1600 > LARGE_PLOT_RAI;
      document.getElementById('mapMeasureResult').textContent = (isBoundary ? 'พื้นที่แปลงใหม่: ' : 'พื้นที่โดยประมาณ: ') + formatArea(sqmNow);
      document.getElementById('mapMeasureNote').textContent = big
        ? `⚠ พื้นที่ใหญ่ผิดปกติ (เกิน ${LARGE_PLOT_RAI.toLocaleString('th-TH')} ไร่) ตรวจว่าคลิกจุดพลาดหรือแนวข้ามกันหรือไม่ ใช้ “ย้อนจุด” แก้ไขได้`
        : (isBoundary ? 'ตรวจแนวขอบให้ตรงกับคันนาจริงก่อนกด “เสร็จสิ้น” เพื่อบันทึกทับขอบเดิม' : 'พื้นที่คำนวณโดยประมาณจากรูปหลายเหลี่ยมที่คลิก');
    } else {
      if (pts.length > 1) L.polyline(pts, { color, weight: 3, dashArray: '6 4' }).addTo(mapDrawLayer);
      document.getElementById('mapMeasureResult').textContent = `เพิ่มอีก ${3 - pts.length} จุดเพื่อคำนวณพื้นที่`;
      document.getElementById('mapMeasureNote').textContent = 'ต้องมีอย่างน้อย 3 จุด และควรคลิกวนรอบแปลงโดยไม่ข้ามกัน';
    }
  }
}

function commitBoundaryPoints(points, sqm) {
  const p = getP();
  if (!p) return;
  p.boundaryPoints = points.map((pt) => ({ lat: Number(pt.lat.toFixed(6)), lng: Number(pt.lng.toFixed(6)) }));
  const raiTotal = sqm / 1600;
  p.rai = Math.floor(raiTotal);
  const rem = sqm - p.rai * 1600;
  p.ngan = Math.floor(rem / 400);
  p.wah = Math.round(((rem - p.ngan * 400) / 4) * 10) / 10;

  // Auto-pin centroid if the plot had no pin yet
  if (!isPlotPinned(p) && p.boundaryPoints.length) {
    p.lat = Number((p.boundaryPoints.reduce((a, b) => a + b.lat, 0) / p.boundaryPoints.length).toFixed(6));
    p.lng = Number((p.boundaryPoints.reduce((a, b) => a + b.lng, 0) / p.boundaryPoints.length).toFixed(6));
  }

  // FIX: Always clear temporary draw layer so old points/polygons never stay stuck on top!
  if (mapDrawLayer) mapDrawLayer.clearLayers();
  clearNdviLayer(false);
  mapMeasurePoints = [];
  mapMode = 'pin';

  const result = document.getElementById('mapMeasureResult');
  const note = document.getElementById('mapMeasureNote');
  if (result) result.textContent = 'บันทึกขอบแปลงแล้ว · ' + formatArea(sqm);
  if (note) note.textContent = 'บันทึกขอบเขตแปลงลงบัญชีและซิงก์คลาวด์ทันที สามารถกด “ลบขอบแปลงเดิม” หรือตีใหม่ได้ทุกเมื่อ';

  save(true);
  updateMapToolsUI();
  showMsg('บันทึกขอบเขตแปลงและคำนวณพื้นที่แล้ว');
}

function finishMapMeasure() {
  if (mapMode === 'pin') return showMsg('เลือกโหมดวัดระยะ วัดพื้นที่ หรือตีขอบแปลงก่อน');
  const mode = mapMode;
  const min = mode === 'distance' ? 2 : 3;
  if (mapMeasurePoints.length < min) {
    return showMsg(mode === 'distance' ? 'วัดระยะต้องมีอย่างน้อย 2 จุด' : 'ต้องมีอย่างน้อย 3 จุด');
  }
  const result = document.getElementById('mapMeasureResult');
  const note = document.getElementById('mapMeasureNote');

  if (mode === 'distance') {
    if (result) result.textContent = 'ระยะรวม: ' + formatDistance(calcDistanceMeters(mapMeasurePoints));
    if (note) note.textContent = 'บันทึกผลชั่วคราวบนหน้าจอ กด “ล้างเส้นที่วาด” เพื่อลบออก';
    mapMode = 'pin';
    mapMeasurePoints = [];
    updateMapToolsUI();
    showMsg('คำนวณระยะทางแล้ว');
    return;
  }

  const sqm = calcPolygonAreaSqm(mapMeasurePoints);
  if (mode === 'area') {
    if (result) result.textContent = 'พื้นที่โดยประมาณ: ' + formatArea(sqm);
    if (note) note.textContent = 'บันทึกผลชั่วคราวบนหน้าจอ กด “ล้างเส้นที่วาด” เพื่อลบออก';
    mapMode = 'pin';
    mapMeasurePoints = [];
    updateMapToolsUI();
    showMsg('คำนวณพื้นที่ชั่วคราวแล้ว');
    return;
  }

  // Boundary mode
  const pointsCopy = mapMeasurePoints.slice();
  if (sqm / 1600 > LARGE_PLOT_RAI) {
    openConfirmModal({
      title: 'พื้นที่แปลงใหญ่ผิดปกติ',
      message: `แนวแปลงมีขนาดประมาณ ${Math.round(sqm / 1600).toLocaleString('th-TH')} ไร่ (เกิน ${LARGE_PLOT_RAI.toLocaleString('th-TH')} ไร่) อาจคลิกจุดพลาดหรือแนวข้ามกัน ต้องการบันทึกขอบเขตนี้ต่อหรือไม่?`,
      confirmText: 'บันทึกต่อไป',
      cancelText: 'กลับไปแก้ไขจุด',
      danger: true,
      onConfirm: () => commitBoundaryPoints(pointsCopy, sqm),
    });
    return;
  }
  commitBoundaryPoints(pointsCopy, sqm);
}

function undoMapPoint() {
  if (!['distance', 'area', 'boundary'].includes(mapMode) || !mapMeasurePoints.length) {
    return showMsg('ยังไม่มีจุดที่กำลังวาดให้ย้อนกลับ');
  }
  mapMeasurePoints.pop();
  redrawMapMeasurement();
  updateMapToolsUI();
}

function wipeStrayMapVectors() {
  if (mapDrawLayer) mapDrawLayer.clearLayers();
  if (!plotMap || !window.L) return;
  plotMap.eachLayer((layer) => {
    if (layer instanceof L.Path && (!mapMarkers || !mapMarkers.hasLayer(layer))) {
      try { plotMap.removeLayer(layer); } catch { /* ignore */ }
    }
  });
}

function clearMapMeasurement() {
  const p = getP();
  const hasTemp = mapMeasurePoints.length > 0 || Boolean(mapDrawLayer && mapDrawLayer.getLayers().length > 0);
  const hasSaved = Boolean(p && Array.isArray(p.boundaryPoints) && p.boundaryPoints.length > 0);

  // If there is no active temporary drawing, offer to delete the saved boundary directly
  if (!hasTemp && hasSaved) {
    clearBoundary();
    return;
  }

  mapMeasurePoints = [];
  wipeStrayMapVectors();
  mapMode = 'pin';
  const r = document.getElementById('mapMeasureResult');
  if (r) r.textContent = 'ยังไม่มีการวัดระยะหรือพื้นที่';
  const n = document.getElementById('mapMeasureNote');
  if (n) n.textContent = 'ล้างเส้นที่กำลังวาดแล้ว (หากต้องการลบขอบแปลงที่บันทึกไว้ถาวร ให้กดปุ่ม “ลบขอบแปลงเดิม”)';
  renderMapMarkers(false);
  updateMapToolsUI();
  showMsg('ล้างเส้นที่กำลังวาดแล้ว');
}

function clearBoundary() {
  const p = getP();
  const hasSaved = Boolean(p && Array.isArray(p.boundaryPoints) && p.boundaryPoints.length > 0);
  const hasTemp = mapMeasurePoints.length > 0 || Boolean(mapDrawLayer && mapDrawLayer.getLayers().length > 0);

  if (!hasSaved && !hasTemp) {
    return showMsg('แปลงนี้ยังไม่มีขอบเขตที่บันทึกไว้');
  }

  if (!hasSaved && hasTemp) {
    mapMeasurePoints = [];
    wipeStrayMapVectors();
    mapMode = 'pin';
    renderMapMarkers(false);
    updateMapToolsUI();
    showMsg('ล้างเส้นที่กำลังวาดแล้ว');
    return;
  }

  openConfirmModal({
    title: 'ลบขอบเขตแปลงนาเดิม?',
    message: `ต้องการลบแนวขอบเขตที่บันทึกไว้ของแปลง “${p.name}” หรือไม่? แปลงจะคงหมุดตำแหน่งไว้ให้ (ส่วนค่า ไร่/งาน/ตร.ว. แก้ไขได้ในแท็บตั้งค่าหรือตีขอบใหม่)`,
    confirmText: 'ลบขอบเขตแปลง',
    cancelText: 'ยกเลิก',
    danger: true,
    onConfirm: () => {
      const cur = getP();
      if (!cur) return;
      const pts = (cur.boundaryPoints || [])
        .map((pt) => ({ lat: Number(pt.lat), lng: Number(pt.lng) }))
        .filter((pt) => Number.isFinite(pt.lat) && Number.isFinite(pt.lng));
      if (!isPlotPinned(cur) && pts.length) {
        cur.lat = Number((pts.reduce((a, b) => a + b.lat, 0) / pts.length).toFixed(6));
        cur.lng = Number((pts.reduce((a, b) => a + b.lng, 0) / pts.length).toFixed(6));
      }
      cur.boundaryPoints = [];
      clearNdviLayer(true);
      mapMeasurePoints = [];
      mapMode = 'pin';
      if (mapMarkers) mapMarkers.clearLayers();
      wipeStrayMapVectors();
      const r = document.getElementById('mapMeasureResult');
      if (r) r.textContent = 'ลบขอบเขตแปลงเดิมแล้ว — กด “ตีขอบแปลง” เพื่อวาดใหม่ได้ทันที';
      // Immediate cloud sync so reloading won't resurrect the deleted boundary!
      save(true);
      updateMapToolsUI();
      if (plotMap) plotMap.invalidateSize();
      showMsg('ลบขอบเขตแปลงเรียบร้อยแล้ว');
    },
  });
}

function renderMapMarkers(fit = false) {
  if (!plotMap || !mapMarkers) return;
  mapMarkers.clearLayers();
  if (mapMode === 'pin' && mapMeasurePoints.length === 0) {
    wipeStrayMapVectors();
  }
  let bounds = [];
  let curBounds = [];
  const plotsToDraw = mapViewAll ? state.plots : state.plots.filter((pl) => pl.id === state.currPlot);

  plotsToDraw.forEach((pl) => {
    const isCurrent = pl.id === state.currPlot;
    const bps = Array.isArray(pl.boundaryPoints) ? pl.boundaryPoints : [];
    if (bps.length >= 3) {
      const ll = bps.map((pt) => [Number(pt.lat), Number(pt.lng)]);
      const isRedrawingCurrent = isCurrent && mapMode === 'boundary';
      const isDrawingMode = mapMode !== 'pin';
      const polyStyle = isRedrawingCurrent
        ? { color: '#94a3b8', weight: 2, dashArray: '6 6', fillColor: '#94a3b8', fillOpacity: 0.05, interactive: false }
        : isCurrent
          ? { color: '#15803d', weight: 3.5, fillColor: '#4ade80', fillOpacity: 0.14, interactive: !isDrawingMode }
          : { color: '#64748b', weight: 2, fillColor: '#94a3b8', fillOpacity: 0.08, interactive: !isDrawingMode };
      const poly = L.polygon(ll, polyStyle).addTo(mapMarkers);
      if (!isDrawingMode) {
        poly.bindTooltip(escapeHTML(pl.name || 'แปลงนา'));
        if (isCurrent) {
          const popWrap = document.createElement('div');
          const popTitle = document.createElement('b');
          popTitle.textContent = `ขอบเขตแปลง: ${pl.name || 'แปลงนา'}`;
          popWrap.appendChild(popTitle);
          const popSub = document.createElement('div');
          popSub.className = 'text-[11px] text-slate-500 mt-0.5';
          popSub.textContent = `${bps.length} จุด · ${pl.rai} ไร่ ${pl.ngan} งาน ${pl.wah} ตร.ว.`;
          popWrap.appendChild(popSub);
          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.textContent = 'ลบขอบเขตแปลงนี้';
          delBtn.className = 'mt-2 w-full px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold';
          delBtn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            poly.closePopup();
            clearBoundary();
          });
          popWrap.appendChild(delBtn);
          poly.bindPopup(popWrap);
        } else {
          poly.on('click', () => selectPlot(pl.id, 'map'));
        }
      }
      bounds = bounds.concat(ll);
      if (isCurrent) curBounds = curBounds.concat(ll);
    }

    if (!isPlotPinned(pl)) return;
    const marker = L.marker([Number(pl.lat), Number(pl.lng)], { title: pl.name }).addTo(mapMarkers);
    const wrap = document.createElement('div');
    const title = document.createElement('b');
    title.textContent = pl.name;
    wrap.appendChild(title);
    const detail = document.createElement('div');
    detail.textContent = `${pl.rai} ไร่ ${pl.ngan} งาน ${pl.wah} ตร.ว.`;
    wrap.appendChild(detail);
    if (!isCurrent) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'เลือกแปลงนี้';
      button.className = 'mt-2 px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-xs font-bold';
      button.addEventListener('click', () => {
        marker.closePopup();
        selectPlot(pl.id, 'map');
      });
      wrap.appendChild(button);
    }
    marker.bindPopup(wrap);
    bounds.push([Number(pl.lat), Number(pl.lng)]);
    if (isCurrent) curBounds.push([Number(pl.lat), Number(pl.lng)]);
  });

  if (fit) {
    const target = (!mapViewAll && curBounds.length) ? curBounds : bounds;
    if (target.length === 1) plotMap.setView(target[0], 16);
    else if (target.length > 1) plotMap.fitBounds(target, { padding: [28, 28], maxZoom: target === curBounds ? 18 : 17 });
  }
  updateMapViewButtons();
  updateMapStatus();
  updateMapToolsUI();
  renderBoundaryAnalysis();
}

function ndviISO(d) {
  return d.toISOString().slice(0, 10);
}

function initNdviDates() {
  const e = document.getElementById('ndviEndDate');
  const b = document.getElementById('ndviStartDate');
  if (!e || !b || e.value) return;
  const now = new Date();
  e.value = ndviISO(now);
  b.value = ndviISO(new Date(now.getTime() - 30 * 86400000));
}

function clearNdviLayer(clearText) {
  if (ndviLayer && plotMap) {
    try { plotMap.removeLayer(ndviLayer); } catch (e) { /* ignore */ }
  }
  ndviLayer = null;
  ndviLayerPlotId = null;
  if (clearText) {
    const r = document.getElementById('ndviMapResult');
    if (r) r.textContent = 'ซ่อนชั้น NDVI แล้ว';
  }
}

function renderNdviResult(d) {
  const r = document.getElementById('ndviMapResult');
  if (!r) return;
  const st = d.stats;
  const pc = st && st.classPercent;
  const f = (v) => v == null ? '—' : Number(v).toFixed(1) + '%';
  let h = `<div><b>ภาพวันที่ ${escapeHTML(String(d.observedAt || 'ไม่ระบุ'))}</b> · ใช้ภาพที่ผ่านตัวกรอง ${Number(d.imageCandidates) || 0} ภาพ (แสดงภาพล่าสุด)</div>`;
  if (st) {
    h += `<div class="mt-1">NDVI เฉลี่ยในแปลง: <b>${st.meanNdvi == null ? '—' : Number(st.meanNdvi).toFixed(2)}</b>${st.validPercent != null ? ` · พื้นที่ที่มีข้อมูลใช้ได้ ${f(st.validPercent)}` : ''}</div>`;
    if (pc) {
      h += `<div class="mt-1.5 grid grid-cols-2 gap-1.5"><span><i class="fa-solid fa-square" style="color:#d73027"></i> ต่ำ &lt;0.40: <b>${f(pc.low)}</b></span><span><i class="fa-solid fa-square" style="color:#fee08b"></i> กลาง 0.40–0.60: <b>${f(pc.medium)}</b></span><span><i class="fa-solid fa-square" style="color:#a6d96a"></i> สูง 0.60–0.75: <b>${f(pc.high)}</b></span><span><i class="fa-solid fa-square" style="color:#006837"></i> สูงมาก ≥0.75: <b>${f(pc.veryHigh)}</b></span></div><div class="text-[9px] text-slate-500 mt-1">สัดส่วนคิดจากพิกเซลที่ใช้ได้เท่านั้น</div>`;
    }
  } else {
    h += '<div class="mt-1 text-slate-500">ไม่สามารถคำนวณสถิติรายโซนได้ แต่แสดงชั้นแผนที่แล้ว</div>';
  }
  h += '<div class="mt-1 text-[9px] text-slate-500">NDVI เป็นดัชนีพืชพรรณจากดาวเทียม ไม่ใช่การวินิจฉัยสุขภาพข้าวโดยตรง ควรเทียบกับพันธุ์ อายุข้าว และการสำรวจในแปลง</div>';
  r.innerHTML = h;

  if (d?.stats?.meanNdvi != null) {
    satelliteSurfaceData = { ...(satelliteSurfaceData || {}), ndvi: Number(d.stats.meanNdvi), observedAt: d.observedAt };
    if (d.observedAt) recordPlotNdviPoint(getP(), d.observedAt, Number(d.stats.meanNdvi));
    renderSatelliteYieldEstimation();
  }
}

async function runNdviMap() {
  if (ndviBusy) return;
  const p = getP();
  const r = document.getElementById('ndviMapResult');
  const btn = document.getElementById('ndviRunBtn');
  if (!r) return;
  if (!p || !Array.isArray(p.boundaryPoints) || p.boundaryPoints.length < 3) {
    r.textContent = 'ต้องตีขอบแปลงอย่างน้อย 3 จุดก่อน';
    return;
  }
  if (!satelliteSurfaceConfig.endpoint) {
    r.textContent = 'ยังไม่ได้ตั้งค่า backend';
    return;
  }
  if (!plotMap) {
    r.textContent = 'แผนที่ยังไม่พร้อม';
    return;
  }
  const start = document.getElementById('ndviStartDate').value;
  const end = document.getElementById('ndviEndDate').value;
  if (!start || !end) {
    r.textContent = 'กรุณาเลือกช่วงวันที่';
    return;
  }
  let pts = p.boundaryPoints.map((pt) => ({ lat: Number(pt.lat), lng: Number(pt.lng) }));
  if (pts.length > 200) {
    const step = pts.length / 200;
    pts = Array.from({ length: 200 }, (_, i) => pts[Math.floor(i * step)]);
  }
  ndviBusy = true;
  if (btn) btn.disabled = true;
  r.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1 text-emerald-600"></i>กำลังประมวลผลภาพดาวเทียม อาจใช้เวลา 10–30 วินาที...';
  try {
    const token = currentUser ? await currentUser.getIdToken() : null;
    if (!token) throw new Error('UNAUTHENTICATED');
    const res = await fetch(satelliteSurfaceConfig.endpoint, {
      method: 'POST',
      cache: 'no-store',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'ndviMap', idToken: token, boundaryPoints: pts, startDate: start, endDate: end }),
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const d = await res.json();
    if (d && d.error) throw new Error(d.error);
    const url = d && (d.tileUrl || (Array.isArray(d.tiles) && d.tiles[0]));
    if (!url || typeof url !== 'string' || url.indexOf('https://earthengine.googleapis.com/') !== 0) {
      throw new Error('EE_MAP_CREATE_FAILED');
    }
    clearNdviLayer(false);
    ndviLayer = L.tileLayer(url, {
      opacity: 0.85,
      maxZoom: 22,
      maxNativeZoom: 19,
      pane: 'ndviPane',
      attribution: 'NDVI: Copernicus Sentinel-2 / Google Earth Engine',
    }).addTo(plotMap);
    ndviLayerPlotId = p.id;
    renderNdviResult(d);
  } catch (err) {
    console.warn('NDVI map failed:', err);
    const m = String((err && err.message) || '');
    r.textContent = NDVI_ERRORS[m] || ('เกิดข้อผิดพลาด: ' + m.slice(0, 160));
  } finally {
    ndviBusy = false;
    if (btn) btn.disabled = false;
  }
}

function renderBoundaryAnalysis() {
  initNdviDates();
  const p = getP();
  if (ndviLayerPlotId && (!p || p.id !== ndviLayerPlotId)) clearNdviLayer(false);
  const status = document.getElementById('boundaryAnalysisStatus');
  const content = document.getElementById('boundaryAnalysisContent');
  if (!p || !status || !content) return;
  const pts = Array.isArray(p.boundaryPoints) ? p.boundaryPoints : [];
  renderNdviSeriesChart();
  if (pts.length < 3) {
    status.textContent = 'ยังไม่ตีแปลง';
    status.className = 'text-[10px] font-bold rounded-full px-2.5 py-0.5 bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300';
    content.innerHTML = 'เลือก “ตีขอบแปลง” แล้วคลิกวนตามขอบนาจริงอย่างน้อย 3 จุด จากนั้นกด “เสร็จสิ้น” ระบบจะบันทึกแนวเขต คำนวณพื้นที่ และแสดงผลวิเคราะห์เบื้องต้น';
    return;
  }
  const ll = pts.map((pt) => L.latLng(Number(pt.lat), Number(pt.lng)));
  const sqm = calcPolygonAreaSqm(ll);
  const perim = calcDistanceMeters(ll) + ll[ll.length - 1].distanceTo(ll[0]);
  const rai = sqm / 1600;
  const areaStr = formatArea(sqm);
  const d = satelliteSurfaceData || {};
  let ndviText = 'ยังไม่มีค่า NDVI ที่ยืนยันได้จาก backend จึงยังสรุปสุขภาพข้าวรายโซนไม่ได้';
  if (d.ndvi != null) {
    const n = Number(d.ndvi);
    ndviText = `NDVI ล่าสุด ${n.toFixed(2)}: ${n < 0.2 ? 'ค่าต่ำ อาจเป็นดินเปลือย น้ำ หรือพืชปกคลุมเบาบาง' : n < 0.4 ? 'ค่าต่ำถึงปานกลาง ควรเปรียบเทียบกับอายุข้าว' : n < 0.65 ? 'ค่าปานกลางถึงค่อนข้างสูง พืชพรรณเขียวในระดับหนึ่ง' : 'ค่าสูง พืชพรรณเขียวหนาแน่น แต่อาจอิ่มตัวในช่วงข้าวโตเต็มที่'}${d.observedAt ? ' (ภาพวันที่ ' + escapeHTML(d.observedAt) + ')' : ''}`;
  }
  const age = p.sowDate ? Math.max(0, Math.floor((new Date(dateISO() + 'T12:00:00') - new Date(p.sowDate + 'T12:00:00')) / 86400000)) : null;
  const warning = rai > 0 && Math.abs(rai - totalRai(p)) > 0.15 ? 'ควรตรวจว่าพื้นที่จากแนวเขตตรงกับพื้นที่ที่กรอกไว้หรือไม่' : 'พื้นที่คำนวณตรงกับแนวเขตที่วาดไว้';
  const bigBanner = rai > LARGE_PLOT_RAI
    ? `<div class="mb-2 rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-900/20 dark:border-rose-800 p-2.5 text-[10px] font-bold text-rose-800 dark:text-rose-200"><i class="fa-solid fa-triangle-exclamation mr-1"></i>แนวแปลงใหญ่ผิดปกติ (ประมาณ ${Math.round(rai).toLocaleString('th-TH')} ไร่) แนะนำกด “ลบขอบเขตแปลง” แล้วตีใหม่</div>`
    : '';
  status.textContent = 'ตีขอบแล้ว · ' + pts.length + ' จุด';
  status.className = 'text-[10px] font-bold rounded-full px-2.5 py-0.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200';
  content.innerHTML = `${bigBanner}<div class="grid grid-cols-2 gap-2 mb-2.5"><div class="rounded-xl bg-white/90 dark:bg-slate-900/60 p-2.5 border border-emerald-100 dark:border-slate-700"><div class="text-[9px] text-slate-500">พื้นที่จากแนวเขต</div><div class="font-extrabold text-xs mt-0.5">${areaStr}</div></div><div class="rounded-xl bg-white/90 dark:bg-slate-900/60 p-2.5 border border-emerald-100 dark:border-slate-700"><div class="text-[9px] text-slate-500">ความยาวเส้นรอบแปลง</div><div class="font-extrabold text-xs mt-0.5">${formatDistance(perim)}</div></div></div><ul class="list-disc pl-4 space-y-1 text-[10px]"><li>ขนาดแปลงประมาณ ${rai.toLocaleString('th-TH', { maximumFractionDigits: 3 })} ไร่ ใช้เป็นฐานคำนวณต้นทุนและปุ๋ยต่อไร่</li><li>${age === null ? 'ยังไม่ได้ระบุวันหว่าน' : `อายุข้าวตามวันหว่านประมาณ ${age} วัน`}</li><li>${ndviText}</li><li>${warning}</li></ul><p class="mt-2 text-[9px] text-amber-700 dark:text-amber-300">ข้อจำกัด: ผลนี้เป็นการคำนวณเชิงแผนที่ ไม่ใช่การรังวัดทางกฎหมาย</p>`;
}

function setCurrentPlotLocation(lat, lng) {
  const p = getP();
  if (!p) return;
  p.lat = Number(Number(lat).toFixed(6));
  p.lng = Number(Number(lng).toFixed(6));
  save(true);
  showMsg('ปักหมุดแปลงนาเรียบร้อย');
  if (plotMap) plotMap.setView([p.lat, p.lng], Math.max(plotMap.getZoom(), 16));
}

function clearCurrentPlotPin() {
  const p = getP();
  if (!p || !isPlotPinned(p)) return showMsg('แปลงนี้ยังไม่มีหมุด');
  openConfirmModal({
    title: 'ลบหมุดตำแหน่งแปลง?',
    message: 'ต้องการลบพิกัดหมุดของแปลงนี้หรือไม่? (พยากรณ์อากาศเฉพาะพื้นที่จะหยุดแสดงจนกว่าจะปักหมุดใหม่)',
    confirmText: 'ลบหมุด',
    danger: true,
    onConfirm: () => {
      p.lat = null;
      p.lng = null;
      weatherData = null;
      weatherRequestedKey = '';
      satelliteSurfaceData = null;
      satelliteRequestedKey = '';
      save(true);
      showMsg('ลบหมุดแล้ว');
    },
  });
}

function useMyLocation() {
  if (!navigator.geolocation) {
    showMsg('เบราว์เซอร์นี้ไม่รองรับการระบุตำแหน่ง');
    return;
  }
  showMsg('กำลังขอตำแหน่ง GPS จากอุปกรณ์...');
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      if (mapMode !== 'pin') setMapMode('pin');
      setCurrentPlotLocation(pos.coords.latitude, pos.coords.longitude);
      if (plotMap) plotMap.setView([pos.coords.latitude, pos.coords.longitude], 17);
    },
    (err) => {
      const msg = err.code === 1 ? 'ไม่ได้รับอนุญาตให้ใช้ตำแหน่ง' : err.code === 2 ? 'ระบุตำแหน่งไม่ได้' : 'หมดเวลารอพิกัด';
      showMsg(msg + ' — แตะบนแผนที่แทนได้');
    },
    { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
  );
}

function updateMapStatus() {
  const p = getP();
  const a = document.getElementById('plotCoordinateStatus');
  const b = document.getElementById('mapSelectedPlot');
  const c = document.getElementById('settingsPinStatus');
  if (!p) {
    if (a) a.textContent = 'เพิ่มแปลงนาเพื่อเริ่มปักหมุด';
    if (b) b.textContent = 'ยังไม่มีแปลงที่เลือก';
    if (c) c.textContent = 'ยังไม่มีแปลงนา';
    return;
  }
  const pinned = isPlotPinned(p);
  const text = pinned
    ? `ละติจูด ${Number(p.lat).toFixed(6)}, ลองจิจูด ${Number(p.lng).toFixed(6)}`
    : 'ยังไม่ได้ปักหมุด — แตะบนแผนที่หรือกดตำแหน่ง GPS';
  if (a) a.textContent = text;
  if (b) b.textContent = 'แปลงที่เลือก: ' + p.name;
  if (c) c.textContent = pinned ? text : 'ยังไม่ได้ปักหมุด';
}

// ============================================================================
// Water, Fertilizer Calculator, Soil pH & Chemical Logs
// ============================================================================
function addWaterLog(e) {
  e.preventDefault();
  const p = getP();
  if (!p) return;
  let level = document.querySelector('input[name="waterLevel"]:checked')?.value;
  if (!level) return showMsg('เลือกสภาพน้ำในนาก่อน');
  if (level === 'ดินแห้งแตก' && document.getElementById('waterAltDry')?.checked) {
    level += ' (ตั้งใจแกล้งข้าว)';
  }
  const today = dateISO();
  p.wLogs = (p.wLogs || []).filter((w) => w.d !== today);
  p.wLogs.push({ id: Date.now(), l: level, d: today });
  save();
  if (e.target && e.target.reset) e.target.reset();
  showMsg('บันทึกสภาพน้ำแล้ว ดูคำแนะนำด้านล่าง');
  setTimeout(() => document.getElementById('waterAdviceBox')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 150);
}

function deleteWaterLog(id) {
  const p = getP();
  if (!p) return;
  openConfirmModal({
    title: 'ลบบันทึกสภาพน้ำ?',
    message: 'ต้องการลบประวัติน้ำรายการนี้หรือไม่?',
    confirmText: 'ลบรายการ',
    danger: true,
    onConfirm: () => {
      p.wLogs = (p.wLogs || []).filter((w) => Number(w.id) !== Number(id));
      save(true);
      showMsg('ลบบันทึกสภาพน้ำแล้ว');
    },
  });
}

function addChemLog(e) {
  e.preventDefault();
  const p = getP();
  if (!p) return;
  p.cLogs.push({
    id: Date.now(),
    t: document.getElementById('chemTypeInput').value,
    n: document.getElementById('chemNameInput').value.trim(),
    d: document.getElementById('chemDateInput').value,
    p: parseInt(document.getElementById('chemPhiInput').value, 10) || 0,
    dr: document.getElementById('droneToggle').checked,
  });
  save();
  e.target.reset();
  document.getElementById('chemDateInput').value = dateISO();
  showMsg('บันทึกประวัติการพ่นแล้ว');
}

function deleteChemLog(id) {
  const p = getP();
  if (!p) return;
  openConfirmModal({
    title: 'ลบประวัติการพ่นยา?',
    message: 'ต้องการลบประวัติการพ่นรายการนี้หรือไม่?',
    confirmText: 'ลบรายการ',
    danger: true,
    onConfirm: () => {
      p.cLogs = (p.cLogs || []).filter((c) => Number(c.id) !== Number(id));
      save(true);
      showMsg('ลบประวัติการพ่นแล้ว');
    },
  });
}

function renderLogs() {
  const p = getP();
  if (!p) return;

  let wh = '';
  (p.wLogs || []).slice().reverse().forEach((w) => {
    let ic = 'fa-water';
    let col = 'text-sky-600 bg-sky-100 dark:bg-sky-900/40 dark:text-sky-300';
    if (String(w.l).includes('แห้ง')) {
      ic = 'fa-sun';
      col = 'text-amber-600 bg-amber-100 dark:bg-amber-900/40 dark:text-amber-300';
    } else if (String(w.l).includes('ชื้น') || String(w.l).includes('แฉะ')) {
      ic = 'fa-seedling';
      col = 'text-emerald-600 bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300';
    }
    wh += `<div class="bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/80 rounded-xl p-3 flex justify-between items-center gap-2 text-xs"><div class="flex items-center font-bold min-w-0"><div class="w-8 h-8 rounded-xl flex items-center justify-center mr-3 shrink-0 ${col}"><i class="fa-solid ${ic}"></i></div><div class="truncate">${escapeHTML(w.l)}<div class="text-[10px] font-medium text-slate-400">${escapeHTML(w.d)}</div></div></div><button type="button" onclick="deleteWaterLog(${Number(w.id)})" title="ลบรายการ" class="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 flex items-center justify-center shrink-0 transition"><i class="fa-solid fa-trash-can text-[11px]"></i></button></div>`;
  });
  document.getElementById('waterHistoryList').innerHTML = wh || '<div class="text-slate-400 text-xs text-center py-3">ยังไม่มีประวัติการจัดการน้ำ</div>';

  let ch = '';
  (p.cLogs || []).slice().reverse().forEach((c) => {
    const safeDate = addD(c.d, Number(c.p) || 0);
    const diff = Math.ceil((safeDate - new Date()) / 86400000);
    const safe = diff <= 0;
    let ic = 'fa-flask';
    let col = 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300';
    if (String(c.t).includes('ฮอร์โมน')) { ic = 'fa-leaf'; col = 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'; }
    else if (String(c.t).includes('ฆ่าหญ้า')) { ic = 'fa-skull-crossbones'; col = 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'; }
    else if (String(c.t).includes('โรค')) { ic = 'fa-bug'; col = 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'; }
    ch += `<div class="bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/80 rounded-xl p-3 flex justify-between items-center gap-2 text-xs mb-2"><div class="flex items-center min-w-0"><div class="w-9 h-9 rounded-xl ${col} flex items-center justify-center mr-3 text-sm shrink-0"><i class="fa-solid ${ic}"></i></div><div class="min-w-0"><div class="font-extrabold text-xs truncate">${escapeHTML(c.n)}</div><div class="text-[10px] text-slate-500 mt-0.5">${escapeHTML(c.t)} · พ่น ${escapeHTML(c.d)}${c.dr ? ' · โดรน' : ''}</div><div class="text-[9px] text-slate-400">ครบระยะเว้นเก็บเกี่ยว: ${fmtD(safeDate)}</div></div></div><div class="flex items-center gap-1.5 shrink-0"><span class="px-2 py-1 rounded-lg font-bold text-[10px] ${safe ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'}">${safe ? 'ปลอดภัยแล้ว' : `รอ ${diff} วัน`}</span><button type="button" onclick="deleteChemLog(${Number(c.id)})" title="ลบรายการ" class="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 flex items-center justify-center transition"><i class="fa-solid fa-trash-can text-[11px]"></i></button></div></div>`;
  });
  document.getElementById('chemHistoryList').innerHTML = ch || '<div class="text-slate-400 text-xs text-center py-3">ยังไม่มีประวัติพ่นยา</div>';

  renderSoilTestCalculator();
  renderSoilPhAnalysis();
  renderWaterAdvice();
  renderLccModule();
  renderScoutingModule();
}

function calculateSoilMix(nLevel, pLevel, kLevel, isSensitive, rai) {
  const reqN = isSensitive ? { low: 12, med: 9, high: 6 }[nLevel] : { low: 18, med: 14, high: 9 }[nLevel];
  const reqP = { low: 6, med: 3, high: 0 }[pLevel];
  const reqK = { low: 6, med: 3, high: 0 }[kLevel];

  const dapPerRai = reqP > 0 ? (reqP / 0.46) : 0;
  const nFromDap = dapPerRai * 0.18;
  const remainN = Math.max(0, reqN - nFromDap);
  const ureaPerRai = remainN / 0.46;
  const mopPerRai = reqK > 0 ? (reqK / 0.60) : 0;

  const ureaSplit1 = Math.max(0, (reqN * 0.55 - nFromDap) / 0.46);
  const ureaSplit2 = Math.max(0, ureaPerRai - ureaSplit1);

  return {
    req: { n: reqN, p: reqP, k: reqK },
    perRai: { urea: ureaPerRai, dap: dapPerRai, mop: mopPerRai, urea1: ureaSplit1, urea2: ureaSplit2 },
    totalPlot: {
      urea: ureaPerRai * rai,
      dap: dapPerRai * rai,
      mop: mopPerRai * rai,
      bagsUrea: (ureaPerRai * rai) / 50,
      bagsDap: (dapPerRai * rai) / 50,
      bagsMop: (mopPerRai * rai) / 50,
    },
  };
}

function saveSoilTestAndCalc() {
  const p = getP();
  if (!p) return;
  const n = document.getElementById('soilTestN')?.value || 'med';
  const phos = document.getElementById('soilTestP')?.value || 'med';
  const k = document.getElementById('soilTestK')?.value || 'med';
  p.soilTest = { ...(p.soilTest || {}), n, p: phos, k };
  persistWithoutFullRender(false);
  renderSoilTestCalculator();
}

function renderSoilTestCalculator() {
  const p = getP();
  const box = document.getElementById('soilFertResultBox');
  const badge = document.getElementById('soilCalcAreaBadge');
  if (!p || !box) return;

  const rai = totalRai();
  if (badge) badge.textContent = `พื้นที่ ${fmtNum(rai, 2)} ไร่`;
  const st = p.soilTest || { n: 'med', p: 'med', k: 'med' };
  const elN = document.getElementById('soilTestN');
  const elP = document.getElementById('soilTestP');
  const elK = document.getElementById('soilTestK');
  if (elN) elN.value = st.n || 'med';
  if (elP) elP.value = st.p || 'med';
  if (elK) elK.value = st.k || 'med';

  const isSens = (RICE_SENSITIVITY[p.variety] || 'insensitive') === 'sensitive';
  const res = calculateSoilMix(st.n || 'med', st.p || 'med', st.k || 'med', isSens, rai);

  box.innerHTML = `
    <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-2">
      <span class="font-bold text-slate-600 dark:text-slate-300">ค่าธาตุอาหารที่ต้องใช้ (N-P-K):</span>
      <span class="font-black text-emerald-700 dark:text-emerald-300">${res.req.n} - ${res.req.p} - ${res.req.k} กก./ไร่</span>
    </div>
    <div class="grid grid-cols-3 gap-2 pt-1 text-center">
      <div class="bg-emerald-50/80 dark:bg-slate-900/60 p-2.5 rounded-xl border border-emerald-100 dark:border-slate-700">
        <div class="text-[9px] text-slate-500 font-bold">ยูเรีย (46-0-0)</div>
        <div class="text-sm font-black mt-0.5">${fmtNum(res.perRai.urea, 1)} <span class="text-[9px] font-normal">กก./ไร่</span></div>
        <div class="text-[10px] font-extrabold text-emerald-700 dark:text-emerald-400 mt-0.5">รวม ${fmtNum(res.totalPlot.urea, 1)} กก.</div>
        <div class="text-[9px] text-slate-400">(~${fmtNum(res.totalPlot.bagsUrea, 1)} กระสอบ)</div>
      </div>
      <div class="bg-sky-50/80 dark:bg-slate-900/60 p-2.5 rounded-xl border border-sky-100 dark:border-slate-700">
        <div class="text-[9px] text-slate-500 font-bold">DAP (18-46-0)</div>
        <div class="text-sm font-black mt-0.5">${fmtNum(res.perRai.dap, 1)} <span class="text-[9px] font-normal">กก./ไร่</span></div>
        <div class="text-[10px] font-extrabold text-sky-700 dark:text-sky-400 mt-0.5">รวม ${fmtNum(res.totalPlot.dap, 1)} กก.</div>
        <div class="text-[9px] text-slate-400">(~${fmtNum(res.totalPlot.bagsDap, 1)} กระสอบ)</div>
      </div>
      <div class="bg-amber-50/80 dark:bg-slate-900/60 p-2.5 rounded-xl border border-amber-100 dark:border-slate-700">
        <div class="text-[9px] text-slate-500 font-bold">MOP (0-0-60)</div>
        <div class="text-sm font-black mt-0.5">${fmtNum(res.perRai.mop, 1)} <span class="text-[9px] font-normal">กก./ไร่</span></div>
        <div class="text-[10px] font-extrabold text-amber-700 dark:text-amber-400 mt-0.5">รวม ${fmtNum(res.totalPlot.mop, 1)} กก.</div>
        <div class="text-[9px] text-slate-400">(~${fmtNum(res.totalPlot.bagsMop, 1)} กระสอบ)</div>
      </div>
    </div>
    <div class="bg-slate-50 dark:bg-slate-900/70 p-2.5 rounded-xl text-[10px] leading-relaxed text-slate-600 dark:text-slate-300">
      <div><b>รอบที่ 1 (อายุ 20-30 วัน):</b> ผสม 18-46-0 (<b>${fmtNum(res.perRai.dap * rai, 1)}</b> กก.) + 0-0-60 (<b>${fmtNum(res.perRai.mop * rai, 1)}</b> กก.) + 46-0-0 (<b>${fmtNum(res.perRai.urea1 * rai, 1)}</b> กก.) หว่านรวมทั้งแปลง</div>
      <div class="mt-1"><b>รอบที่ 2 (ระยะกำเนิดช่อดอก/ตั้งท้อง):</b> หว่านยูเรีย 46-0-0 อีก <b>${fmtNum(res.perRai.urea2 * rai, 1)}</b> กก. ทั้งแปลง (${fmtNum(res.perRai.urea2, 1)} กก./ไร่)</div>
    </div>
  `;
}

function phBandOf(ph) {
  return PH_BANDS.find((b) => ph < b.max) || PH_BANDS[PH_BANDS.length - 1];
}

function saveSoilPh() {
  const p = getP();
  if (!p) return;
  const el = document.getElementById('soilPhInput');
  const raw = el ? el.value.trim() : '';
  if (raw === '') { clearSoilPh(); return; }
  const v = Number(raw);
  if (!Number.isFinite(v) || v < 3 || v > 10) {
    showMsg('ค่า pH ต้องอยู่ระหว่าง 3.0–10.0');
    return;
  }
  p.soilTest = { ...(p.soilTest || { n: 'med', p: 'med', k: 'med' }), ph: Math.round(v * 10) / 10 };
  persistWithoutFullRender(false);
  renderSoilPhAnalysis();
  showMsg('บันทึกค่า pH ดินแล้ว');
}

function clearSoilPh() {
  const p = getP();
  if (!p) return;
  if (p.soilTest && p.soilTest.ph !== undefined) {
    const st = { ...p.soilTest };
    delete st.ph;
    p.soilTest = st;
    persistWithoutFullRender(false);
  }
  const el = document.getElementById('soilPhInput');
  if (el) el.value = '';
  renderSoilPhAnalysis();
}

function renderSoilPhAnalysis() {
  const p = getP();
  const box = document.getElementById('soilPhResultBox');
  const input = document.getElementById('soilPhInput');
  if (!p || !box) return;
  const ph = p.soilTest && isValidCoord(p.soilTest.ph) ? Number(p.soilTest.ph) : null;
  if (input && document.activeElement !== input) input.value = ph === null ? '' : ph;
  if (ph === null) {
    box.innerHTML = '<div class="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">ยังไม่มีค่า pH กรอกผลที่วัดได้จากชุดตรวจดินหรือผลแล็บ เพื่อดูแนวทางปรับปรุงดิน (เกณฑ์ pH ที่เหมาะกับข้าวคือประมาณ 5.5–7.0)</div>';
    return;
  }
  const b = phBandOf(ph);
  const rai = totalRai();
  const soil = p.soilType || 'unknown';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const age = p.sowDate ? Math.floor((today - new Date(p.sowDate + 'T00:00:00')) / 86400000) : null;
  let tips = [];
  let limeHtml = '';

  if (b.lime) {
    const f = soil === 'sandy' ? 0.6 : 1;
    const lo = Math.round((b.lime[0] * f) / 10) * 10;
    const hi = Math.round((b.lime[1] * f) / 10) * 10;
    const tLo = Math.round((lo * rai) / 10) * 10;
    const tHi = Math.round((hi * rai) / 10) * 10;
    limeHtml = `<div class="rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-2.5 text-[10px] leading-relaxed text-amber-900 dark:text-amber-100"><b>ปูนปรับดิน (ปูนมาร์ล / ปูนขาว / โดโลไมท์) โดยประมาณ:</b> ${fmtNum(lo)}–${fmtNum(hi)} กก./ไร่ · รวมแปลง ${fmtNum(rai, 2)} ไร่ ≈ ${fmtNum(tLo)}–${fmtNum(tHi)} กก.<br><span class="opacity-80">${soil === 'unknown' ? 'ยังไม่ระบุชนิดดิน จึงแสดงช่วงกว้าง เลือกชนิดดินที่แท็บตั้งค่าเพื่อให้ช่วงแคบลง' : soil === 'sandy' ? 'คำนวณช่วงสำหรับดินร่วน/ดินทราย' : 'คำนวณช่วงสำหรับดินเหนียว/ร่วนเหนียว'} · ควรยืนยันอัตราจริงกับเจ้าหน้าที่</span></div>`;
  }
  if (b.key === 'veryAcid') {
    tips = [
      'pH ต่ำมาก อาจเป็นดินเปรี้ยวจัด/ดินกรดกำมะถัน ควรให้เกษตรอำเภอหรือสถานีพัฒนาที่ดินตรวจยืนยันก่อนลงทุนปรับดิน',
      'ใส่ปูนตามช่วงด้านบน แบ่งใส่ 2 ครั้ง หว่านแล้วไถคลุกเคล้าตอนเตรียมแปลง ล่วงหน้า 2–4 สัปดาห์ก่อนหว่าน/ปักดำ',
      'เพิ่มอินทรียวัตถุ เช่น ปุ๋ยคอกหมักแล้ว ปุ๋ยพืชสด หรือฟางหมัก เพื่อลดความเป็นพิษจากเหล็ก/อะลูมิเนียม',
      'ไม่ปล่อยให้ดินแห้งแตกระแหงนานในดินที่สงสัยเป็นกรดกำมะถัน และไม่ปล่อยน้ำเปรี้ยวลงแหล่งน้ำสาธารณะโดยตรง',
      'ใช้ยูเรียแทนแอมโมเนียมซัลเฟต เพราะแอมโมเนียมซัลเฟตทำให้ดินเป็นกรดเพิ่ม',
    ];
  } else if (b.key === 'acid') {
    tips = [
      'ใส่ปูนตามช่วงด้านบน หว่านก่อนไถรอบสุดท้ายแล้วคลุกเคล้าให้ทั่ว ล่วงหน้า 2–4 สัปดาห์ก่อนหว่าน/ปักดำ',
      'เพิ่มอินทรียวัตถุ ไถกลบฟางหรือปุ๋ยพืชสด/ปุ๋ยคอกหมักแล้ว',
      'ไม่หว่านปูนพร้อมปุ๋ยยูเรีย/แอมโมเนียมในวันเดียวกัน ควรเว้นอย่างน้อย 1–2 สัปดาห์',
      'ถ้าพบใบเป็นจุดสีส้ม-น้ำตาลแถบกลางแปลงที่ขังน้ำ อาจเป็นพิษจากเหล็ก ใช้การระบายน้ำสลับแห้งช่วยลดอาการ',
    ];
  } else if (b.key === 'ok') {
    tips = [
      'ค่า pH อยู่ในช่วงที่ข้าวใช้ธาตุอาหารได้ดี ไม่ต้องใส่ปูนหรือกำมะถันปรับ',
      'รักษาอินทรียวัตถุในดิน เช่น ไถกลบฟางและตอซัง หรือใช้ปุ๋ยพืชสด',
      'ตรวจซ้ำทุกฤดูปลูกในช่วงเวลาเดียวกัน เพื่อเปรียบเทียบแนวโน้ม',
    ];
  } else if (b.key === 'slightAlk') {
    tips = [
      'ยังอยู่ในระดับที่ปลูกข้าวได้ ในนาน้ำขังค่า pH มักขยับเข้าใกล้กลางเอง ไม่ต้องใส่ปูน',
      'เพิ่มอินทรียวัตถุ เช่น ปุ๋ยคอกหมักแล้ว ฟาง ปุ๋ยพืชสด',
      'เฝ้าระวังอาการขาดสังกะสี (ต้นแคระ ใบอ่อนซีดเป็นแถบ)',
      'ใช้ปุ๋ยแอมโมเนียมซัลเฟตแทนยูเรียบางส่วนได้ เพราะช่วยลดความเป็นด่างเล็กน้อย',
    ];
  } else {
    tips = [
      'ห้ามใส่ปูน ค่านี้สูงกว่าที่ข้าวเหมาะสม ควรตรวจค่า EC (ความเค็ม) และโซเดียมเพิ่ม',
      'เพิ่มอินทรียวัตถุปริมาณมาก เช่น ปุ๋ยคอกหมักแล้ว ปุ๋ยพืชสด ฟางหมัก',
      'ยิปซัมหรือกำมะถันเกษตรใช้เมื่อผลตรวจดินยืนยันแล้วเท่านั้น ตามอัตราของเจ้าหน้าที่',
      'เฝ้าระวังอาการขาดสังกะสีและเหล็ก และใช้น้ำจืดชะล้างเกลือเมื่อมีแหล่งน้ำเพียงพอ',
    ];
  }
  const timing = b.lime && age !== null && age >= 0
    ? `<div class="text-[10px] leading-relaxed text-slate-600 dark:text-slate-300 mt-1">ข้าวปลูกมาแล้วประมาณ ${age} วัน: การใส่ปูนระหว่างข้าวกำลังโตได้ผลช้ากว่าใส่ก่อนเตรียมแปลง ควรวางแผนปรับดินก่อนฤดูถัดไป</div>`
    : '';
  box.innerHTML = `<div class="flex items-center justify-between gap-2"><span class="font-bold text-slate-600 dark:text-slate-300">pH ${fmtNum(ph, 1)}</span><span class="text-[10px] font-black rounded-full px-2.5 py-0.5 ${toneBadgeClass(b.tone)}">${b.label}</span></div>${limeHtml}<ul class="list-disc pl-4 space-y-1 text-[10px] leading-relaxed text-slate-700 dark:text-slate-300">${tips.map((t) => `<li>${escapeHTML(t)}</li>`).join('')}</ul>${timing}<p class="text-[9px] text-slate-500 dark:text-slate-400 leading-relaxed">แนวทางเบื้องต้น ต้องยืนยันกับผลตรวจดินและเจ้าหน้าที่เกษตร</p>`;
}

function computeWaterAdvice() {
  const p = getP();
  if (!p) return null;
  const v = RICE_V[p.variety] || { name: 'ไม่ระบุ', days: 120 };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const age = Math.floor((today - new Date(p.sowDate + 'T00:00:00')) / 86400000);
  const remaining = v.days - Math.max(0, age);
  const f = age / v.days;
  let stage, stageLabel;
  if (age < 0) { stage = 'pre'; stageLabel = 'ยังไม่ถึงวันหว่าน/ปักดำ'; }
  else if (remaining <= 15) { stage = 'harvest'; stageLabel = 'ใกล้เก็บเกี่ยว'; }
  else if (f < 0.12) { stage = 'seedling'; stageLabel = 'ระยะงอก/ต้นกล้า'; }
  else if (f < 0.4) { stage = 'tillering'; stageLabel = 'ระยะแตกกอ'; }
  else if (f < 0.7) { stage = 'booting'; stageLabel = 'ระยะกำเนิดช่อดอก–ตั้งท้อง'; }
  else { stage = 'flowering'; stageLabel = 'ระยะออกดอก–น้ำนม'; }

  const critical = stage === 'booting' || stage === 'flowering';
  const logs = Array.isArray(p.wLogs) ? p.wLogs : [];
  const last = logs.length ? logs[logs.length - 1] : null;
  let level = null;
  let logAge = null;
  if (last) {
    const t = String(last.l || '');
    level = t.includes('แห้ง') ? 'dry' : (t.includes('ชื้น') || t.includes('แฉะ')) ? 'moist' : t.includes('ลึก') ? 'deep' : t.includes('ขัง') ? 'flood' : null;
    logAge = Math.round((today - new Date(last.d + 'T00:00:00')) / 86400000);
    if (!Number.isFinite(logAge)) logAge = null;
  }
  const logFresh = level && logAge !== null && logAge <= 7;

  const daily = weatherData && weatherData.daily;
  let rain3 = null;
  let probMax = null;
  if (daily && Array.isArray(daily.precipitation_sum) && daily.precipitation_sum.length) {
    rain3 = 0;
    probMax = 0;
    for (let i = 0; i < 3 && i < daily.precipitation_sum.length; i++) {
      rain3 += Number(daily.precipitation_sum[i]) || 0;
      probMax = Math.max(probMax, Number(daily.precipitation_probability_max?.[i]) || 0);
    }
  }
  const rainy = rain3 !== null && (rain3 >= 10 || (rain3 >= 5 && probMax >= 70));
  const sm = satelliteSurfaceData && isValidCoord(satelliteSurfaceData.soilMoisture) ? Number(satelliteSurfaceData.soilMoisture) : null;
  const levelText = { dry: 'ดินแห้งแตก', moist: 'ดินเปียกแฉะ', flood: 'น้ำขังตื้น', deep: 'น้ำลึกเกิน 5 ซม.' }[level];
  const reasons = [];
  let status, tone, action = '';
  const target = {
    seedling: 'ให้ดินชื้นถึงมีน้ำเคลือบผิว ยังไม่ต้องขังลึก',
    tillering: 'รักษาน้ำขังตื้นประมาณ 3–5 ซม.',
    booting: 'รักษาน้ำขังประมาณ 3–5 ซม. ระยะนี้อย่าให้ขาดน้ำ',
    flowering: 'รักษาน้ำขังประมาณ 3–5 ซม. ระยะนี้อย่าให้ขาดน้ำ',
  }[stage] || '';

  if (stage === 'pre') {
    status = 'ยังไม่เริ่มปลูก'; tone = 'slate';
    reasons.push('ยังไม่ถึงวันหว่าน/ปักดำตามวันที่ในหน้าตั้งค่า การประเมินน้ำจะเริ่มเมื่อเริ่มปลูก');
  } else if (stage === 'harvest') {
    if ((level === 'flood' || level === 'deep') && logFresh) { status = 'ระบายน้ำออก'; tone = 'rose'; }
    else { status = 'ไม่ต้องเติมน้ำ'; tone = 'green'; }
    reasons.push(`อีกประมาณ ${remaining} วันถึงกำหนดเก็บเกี่ยว ควรระบายน้ำให้ดินแห้งพอเหมาะกับการเก็บเกี่ยวและไม่เติมน้ำเพิ่ม`);
    if (rain3 !== null && rain3 >= 10) reasons.push(`ฝนคาด ${fmtNum(rain3, 1)} มม. ใน 3 วันข้างหน้า ดินอาจแห้งช้า ควรวางแผนระบายน้ำและนัดรถเกี่ยวล่วงหน้า`);
  } else if (!logFresh) {
    status = 'บันทึกสภาพนาก่อน'; tone = 'amber';
    reasons.push(last ? `บันทึกระดับน้ำล่าสุดเมื่อ ${logAge} วันก่อน เก่าเกินกว่าจะใช้ประเมิน` : 'ยังไม่มีบันทึกระดับน้ำของแปลงนี้');
    reasons.push('เลือกสภาพน้ำในนาด้านบนแล้วกดบันทึก ระบบจะบอกคำตอบทันที');
    if (rain3 !== null && rain3 >= 25) reasons.push('ฝนคาดมาก ระวังน้ำล้นแปลง ตรวจทางระบายน้ำ');
  } else if (level === 'deep') {
    if (rain3 !== null && rain3 >= 25) { status = 'ระบายน้ำออก'; tone = 'rose'; reasons.push(`น้ำลึกเกิน 5 ซม. และฝนคาด ${fmtNum(rain3, 1)} มม. ใน 3 วันข้างหน้า ควรระบายน้ำออกก่อน ไม่ให้ท่วมยอดข้าวหรือน้ำล้นพาปุ๋ยออกนอกแปลง`); }
    else { status = 'ระบายน้ำออก'; tone = 'amber'; reasons.push('น้ำลึกเกิน 5 ซม. ควรลดระดับให้เหลือประมาณ 3–5 ซม. (ถ้าน้ำท่วมยอดข้าวให้รีบระบาย)'); }
  } else if (level === 'flood') {
    if (rain3 !== null && rain3 >= 25) { status = 'ระบายน้ำออก'; tone = 'rose'; reasons.push(`แปลงขังน้ำอยู่แล้ว และฝนคาด ${fmtNum(rain3, 1)} มม. ใน 3 วันข้างหน้า ควรลดระดับน้ำให้มีที่รับฝน`); }
    else { status = 'ยังไม่ต้องทำอะไร'; tone = 'green'; reasons.push('แปลงมีน้ำขังตื้นเหมาะสมอยู่แล้ว ยังไม่ต้องเติมน้ำ'); }
  } else if (level === 'moist') {
    if (critical && (rain3 === null || rain3 < 5)) { status = 'เติมน้ำวันนี้'; tone = 'amber'; reasons.push('ดินเปียกแฉะแต่ไม่มีน้ำขัง และระยะนี้ขาดน้ำไม่ได้ ควรเติมน้ำให้ขังก่อนดินแห้ง'); action = target; }
    else if (rainy) { status = 'ยังไม่ต้องทำอะไร'; tone = 'green'; reasons.push('ดินเปียกแฉะ และมีฝนคาดว่าจะช่วยเติมน้ำ'); }
    else { status = 'รอฝน 1–2 วัน แล้วเช็กใหม่'; tone = 'sky'; reasons.push('ดินเปียกแฉะ ยังไม่เร่งเติม ตรวจซ้ำใน 1–2 วัน หากผิวดินเริ่มแตกหรือแห้งให้เติมน้ำ'); action = target; }
  } else {
    if (rainy && !critical) { status = 'รอฝน 1–2 วัน แล้วเช็กใหม่'; tone = 'sky'; reasons.push('แปลงแห้ง แต่ฝนที่คาดน่าจะช่วยได้ หากฝนไม่มาภายใน 1–2 วันให้เติมน้ำ'); action = target; }
    else {
      status = 'เติมน้ำวันนี้'; tone = 'amber';
      reasons.push(critical ? 'แปลงแห้งในระยะที่ขาดน้ำไม่ได้ ควรเติมน้ำโดยเร็ว' : 'แปลงแห้งและยังไม่มีฝนที่น่าจะช่วยได้พอ ควรเติมน้ำ');
      action = target;
      if (String(last && last.l).includes('แกล้งข้าว') && stage === 'tillering') {
        reasons.push('หากตั้งใจแกล้งข้าวช่วงแตกกอ ให้กำหนดช่วงสั้น ๆ และเติมน้ำก่อนเข้าระยะตั้งท้อง');
      }
    }
  }

  const ctx = [`ระยะข้าว: ${stageLabel}${age >= 0 ? ` (อายุประมาณ ${age} วัน)` : ''}`];
  if (logFresh) ctx.push(`บันทึกระดับน้ำล่าสุด: ${levelText}${logAge === 0 ? ' (วันนี้)' : ` (${logAge} วันก่อน)`}`);
  ctx.push(rain3 === null ? 'ยังไม่มีพยากรณ์ฝน (ต้องปักหมุดแปลงก่อน)' : `ฝนคาด 3 วันข้างหน้า ${fmtNum(rain3, 1)} มม. (โอกาสสูงสุด ${fmtNum(probMax)}%)`);
  if (sm !== null) ctx.push(`ความชื้นผิวดินจากดาวเทียม ${fmtNum(sm, 1)}%`);
  return { status, tone, reasons, ctx, action };
}

function goToWaterLog() {
  switchTab('water');
  setTimeout(() => document.getElementById('waterLogCard')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
}

function renderWaterAdvice() {
  const r = computeWaterAdvice();
  const dashEl = document.getElementById('dashWaterAdvice');
  if (dashEl) {
    if (!r) {
      dashEl.innerHTML = '';
    } else {
      const needLog = r.status === 'บันทึกสภาพนาก่อน';
      dashEl.innerHTML = `<div class="flex items-center justify-between gap-2 mb-2.5"><div class="text-xs font-extrabold flex items-center gap-1.5"><span class="w-7 h-7 rounded-xl bg-sky-100 dark:bg-sky-900/40 text-sky-600 dark:text-sky-300 flex items-center justify-center"><i class="fa-solid fa-droplet"></i></span>วันนี้ต้องทำอะไรกับน้ำ</div><span class="text-[11px] font-black rounded-full px-3 py-1 ${toneBadgeClass(r.tone)}">${escapeHTML(r.status)}</span></div><div class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${escapeHTML(r.reasons[0] || '')}</div><button type="button" onclick="goToWaterLog()" class="mt-3 w-full rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:hover:bg-emerald-900/50 border border-emerald-200/70 dark:border-emerald-800 px-3 py-2.5 text-xs font-bold text-emerald-800 dark:text-emerald-200 transition"><i class="fa-solid fa-pen mr-1.5"></i>${needLog ? 'บันทึกสภาพน้ำตอนนี้' : 'อัปเดตสภาพน้ำ / ดูรายละเอียด'}</button>`;
    }
  }
  const box = document.getElementById('waterAdviceBox');
  if (!box) return;
  if (!r) {
    box.innerHTML = '<div class="text-xs text-slate-500">ยังไม่มีแปลงนา</div>';
    return;
  }
  const rest = r.reasons.slice(1);
  box.innerHTML = `<div class="text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-2">คำตอบวันนี้</div><div class="rounded-xl px-3 py-3 text-center ${toneBadgeClass(r.tone)}"><div class="text-base font-black">${escapeHTML(r.status)}</div></div><div class="text-xs leading-relaxed text-slate-700 dark:text-slate-300 mt-2.5">${escapeHTML(r.reasons[0] || '')}</div>${r.action ? `<div class="mt-2 rounded-xl bg-sky-50 dark:bg-sky-900/20 border border-sky-200 dark:border-sky-800 p-2.5 text-[11px] text-sky-900 dark:text-sky-100"><i class="fa-solid fa-ruler-vertical mr-1.5"></i><b>เป้าหมายระดับน้ำ:</b> ${escapeHTML(r.action)}</div>` : ''}<details class="mt-2.5"><summary class="cursor-pointer text-[11px] font-bold text-emerald-700 dark:text-emerald-300">ดูรายละเอียดเพิ่มเติม</summary>${rest.length ? `<ul class="list-disc pl-4 space-y-1 text-[10px] leading-relaxed text-slate-700 dark:text-slate-300 mt-2">${rest.map((t) => `<li>${escapeHTML(t)}</li>`).join('')}</ul>` : ''}<div class="mt-2 pt-2 border-t border-slate-100 dark:border-slate-700 space-y-0.5 text-[10px] text-slate-500 dark:text-slate-400">${r.ctx.map((t) => `<div>• ${escapeHTML(t)}</div>`).join('')}</div></details>`;
}

// ============================================================================
// Knowledge Base & Rice Planting Calendar
// ============================================================================
function initRiceCalendarControls() {
  const varietySelect = document.getElementById('riceCalVariety');
  if (varietySelect && !varietySelect.options.length) {
    const groups = {};
    for (const [key, v] of Object.entries(RICE_V)) {
      (groups[v.group] ??= []).push(`<option value="${key}">${escapeHTML(v.name)} (${v.days} วัน)</option>`);
    }
    varietySelect.innerHTML = Object.entries(groups).map(([g, items]) => `<optgroup label="${escapeHTML(g)}">${items.join('')}</optgroup>`).join('');
  }
  if (varietySelect) {
    const plot = getP();
    varietySelect.value = (plot && RICE_V[plot.variety]) ? plot.variety : (varietySelect.value || 'kdml105');
  }
  renderRiceCalendarKnowledge();
}

function renderRiceCalendarKnowledge() {
  const result = document.getElementById('riceCalendarResult');
  const regionSelect = document.getElementById('riceCalRegion');
  const varietySelect = document.getElementById('riceCalVariety');
  if (!result || !regionSelect || !varietySelect) return;
  const regionKey = regionSelect.value;
  const varietyKey = varietySelect.value;
  const region = RICE_CALENDAR_REGIONS[regionKey];
  const variety = RICE_V[varietyKey];
  const guide = RICE_CALENDAR_GUIDE[varietyKey];

  if (!region) {
    result.innerHTML = '<div class="rounded-xl bg-white/80 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 text-xs text-slate-500 dark:text-slate-300">กรุณาเลือกภูมิภาคก่อน เพื่อไม่ให้ระบบแนะนำเดือนปลูกผิดพื้นที่</div>';
    return;
  }
  if (!variety || !guide) {
    result.innerHTML = '<div class="text-xs text-amber-700 dark:text-amber-300">ยังไม่มีข้อมูลอ้างอิงของพันธุ์นี้ กรุณาตรวจสอบกับศูนย์วิจัยข้าวในพื้นที่</div>';
    return;
  }
  const sensitive = guide.sensitivity === 'sensitive';
  const seasonLine = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3"><div class="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 p-3"><div class="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 mb-1"><i class="fa-solid fa-cloud-rain mr-1"></i>กรอบฤดูนาปี</div><div class="text-sm font-extrabold text-emerald-900 dark:text-emerald-200">${region.wetLabel}</div><div class="text-[9px] text-emerald-800/80 dark:text-emerald-300/80 mt-1">ช่วงอ้างอิงระดับภูมิภาค</div></div><div class="rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900 p-3"><div class="text-[10px] font-bold text-sky-800 dark:text-sky-300 mb-1"><i class="fa-solid fa-droplet mr-1"></i>กรอบนาปรัง/มีชลประทาน</div><div class="text-sm font-extrabold text-sky-900 dark:text-sky-200">${region.dryLabel}</div><div class="text-[9px] text-sky-800/80 dark:text-sky-300/80 mt-1">ทำได้เมื่อมีน้ำเพียงพอและมีแผนส่งน้ำ</div></div></div>`;

  let recommendation = '';
  if (sensitive) {
    if (regionKey === 'northeast') {
      const trialWindow = (varietyKey === 'kdml105' || varietyKey === 'rd6');
      recommendation = `<div class="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3 mt-3"><div class="font-extrabold text-xs text-amber-900 dark:text-amber-200 mb-1">ช่วงที่ควรพิจารณา: มิถุนายน–กลางสิงหาคม</div><p class="text-[11px] leading-relaxed text-amber-900/90 dark:text-amber-100">${trialWindow ? 'งานศึกษาของกรมการข้าวสำหรับนาหว่านข้าวแห้งภาคอีสานพบว่า การปลูกขาวดอกมะลิ 105 และ กข6 ราวกลางเดือนกรกฎาคมให้ผลผลิตดีและช่วยลดวัชพืช' : 'กรมการข้าวแนะนำกรอบมิถุนายนถึงกลางสิงหาคมสำหรับพันธุ์ไวต่อช่วงแสงบางพันธุ์ในภาคอีสาน'} ให้เริ่มเมื่อฝนและความชื้นดินเหมาะ</p></div>`;
    } else if (regionKey === 'north') {
      recommendation = `<div class="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3 mt-3"><div class="font-extrabold text-xs text-amber-900 dark:text-amber-200 mb-1">ควรปลูกในฤดูนาปีตามฝนประจำพื้นที่</div><p class="text-[11px] leading-relaxed text-amber-900/90 dark:text-amber-100">พันธุ์นี้ไวต่อช่วงแสง ให้ยึดกรอบฤดูของภาคเหนือและคำแนะนำศูนย์วิจัยข้าวประจำจังหวัดเพื่อกำหนดวันหว่าน/ปักดำจริง</p></div>`;
    } else {
      recommendation = `<div class="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3 mt-3"><div class="font-extrabold text-xs text-amber-900 dark:text-amber-200 mb-1">ระวัง: พันธุ์ไวต่อช่วงแสง</div><p class="text-[11px] leading-relaxed text-amber-900/90 dark:text-amber-100">ใช้กรอบฤดูนาปีของ${region.label}เป็นจุดเริ่มต้นเท่านั้น วันปลูกมีผลต่อช่วงออกดอกและการเก็บเกี่ยว ควรยืนยันกับศูนย์วิจัยข้าว/เกษตรอำเภอ</p></div>`;
    }
  } else {
    recommendation = `<div class="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 p-3 mt-3"><div class="font-extrabold text-xs text-emerald-900 dark:text-emerald-200 mb-1">ช่วงปลูกเบื้องต้นของพันธุ์ไม่ไวต่อช่วงแสง</div><p class="text-[11px] leading-relaxed text-emerald-900/90 dark:text-emerald-100">ใช้กรอบฤดูนาปี ${region.wetLabel} เป็นทางเลือกหลักเมื่อพึ่งฝน และพิจารณากรอบนาปรัง ${region.dryLabel} เฉพาะเมื่อมีน้ำเพียงพอ</p></div>`;
  }

  const fits = guide.regions.includes(regionKey);
  const fitNotice = fits
    ? '<div class="mt-3 flex items-start gap-2 text-[10px] leading-relaxed text-emerald-800 dark:text-emerald-300"><i class="fa-solid fa-circle-check mt-0.5"></i><span>ภูมิภาคที่เลือกอยู่ในพื้นที่แนะนำหลักที่พบในแหล่งข้อมูลพันธุ์ข้าวที่อ้างอิง</span></div>'
    : `<div class="mt-3 flex items-start gap-2 text-[10px] leading-relaxed text-amber-800 dark:text-amber-300"><i class="fa-solid fa-triangle-exclamation mt-0.5"></i><span>แหล่งข้อมูลเน้นพื้นที่แนะนำหลักเป็น ${guide.regions.map((k) => RICE_CALENDAR_REGIONS[k]?.label || k).join(' / ')} ควรยืนยันว่าพันธุ์นี้เหมาะกับพื้นที่ก่อนซื้อเมล็ดพันธุ์</span></div>`;

  const monthTiles = RICE_CAL_MONTHS.map((m, i) => {
    const n = i + 1;
    const isWet = region.wet.includes(n);
    const isDry = region.dry.includes(n);
    const cls = isWet
      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
      : isDry
        ? 'bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-300'
        : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400';
    const lab = isWet ? 'นาปี' : isDry ? 'นาปรัง*' : 'ช่วงเปลี่ยน';
    return `<div class="rounded-lg border ${cls} px-1 py-2 text-center"><div class="text-[10px] font-extrabold">${m}</div><div class="text-[8px] mt-1">${lab}</div></div>`;
  }).join('');

  result.innerHTML = `<div class="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/60 p-3.5"><div class="flex flex-wrap items-center justify-between gap-2"><div><div class="text-sm font-extrabold">${escapeHTML(variety.name)}</div><div class="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">${escapeHTML(region.label)} · ${sensitive ? 'ไวต่อช่วงแสง — เน้นนาปี' : 'ไม่ไวต่อช่วงแสง'}</div></div><span class="text-[10px] font-bold px-2.5 py-0.5 rounded-full ${sensitive ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'}">${sensitive ? 'วางวันตามช่วงแสง' : 'ยืดหยุ่นกว่าเมื่อมีน้ำ'}</span></div>${seasonLine}<div class="mt-4"><div class="text-[10px] font-extrabold mb-2">ภาพรวมเดือนตามปฏิทินปลูกระดับภูมิภาค</div><div class="grid grid-cols-4 sm:grid-cols-6 gap-1.5">${monthTiles}</div><div class="flex flex-wrap gap-3 mt-2 text-[9px] text-slate-500"><span><i class="fa-solid fa-square text-emerald-500 mr-1"></i>กรอบนาปี</span><span><i class="fa-solid fa-square text-sky-500 mr-1"></i>กรอบนาปรัง/ชลประทาน</span></div></div>${recommendation}${fitNotice}<div class="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700"><a href="${guide.source}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 underline"><i class="fa-solid fa-book-open"></i>${escapeHTML(guide.sourceTitle)}</a><p class="text-[10px] leading-relaxed text-slate-500 dark:text-slate-400 mt-1.5">${escapeHTML(guide.note)}</p></div></div>`;
}

function setKbCat(cat) {
  activeKbCat = cat;
  renderKbCategories();
  renderKnowledge();
}

function renderKbCategories() {
  const el = document.getElementById('kbCategories');
  if (!el) return;
  el.innerHTML = KB_CATS.map((c) => {
    const active = activeKbCat === c;
    return `<button type="button" onclick="setKbCat('${c}')" class="cat-pill ${active ? 'active' : ''}">${c}</button>`;
  }).join('');
}

function renderKnowledge() {
  const input = document.getElementById('kbSearch');
  const list = document.getElementById('kbList');
  if (!input || !list) return;
  const q = input.value.toLowerCase();
  const filtered = KB.filter((k) => (activeKbCat === 'ทั้งหมด' || k.c === activeKbCat) && (k.t.toLowerCase().includes(q) || k.d.toLowerCase().includes(q)));
  list.innerHTML = filtered.map((k) => {
    let bc = 'bg-slate-200 text-slate-700';
    if (k.c.includes('วัชพืช')) bc = 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300';
    else if (k.c.includes('โรค/แมลง')) bc = 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300';
    else if (k.c.includes('ปุ๋ย')) bc = 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300';
    else if (k.c.includes('วิธีทำนา')) bc = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300';
    return `<div class="app-card p-4"><div class="flex justify-between items-start mb-2 gap-2"><span class="font-extrabold text-sm leading-tight">${escapeHTML(k.t)}</span><span class="text-[10px] ${bc} px-2.5 py-0.5 rounded-full font-bold whitespace-nowrap">${escapeHTML(k.c)}</span></div><p class="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">${k.d}</p></div>`;
  }).join('') || `<div class="text-slate-400 text-xs text-center py-6 font-bold">ไม่พบข้อมูล "${escapeHTML(q)}"</div>`;
}

// ============================================================================
// Cost, Profit, Analytics, Yield Estimation & Photo Gallery
// ============================================================================
function renderExpenseCategoryPills() {
  const select = document.getElementById('trxCategory');
  if (!select) return;
  select.innerHTML = Object.entries(EXP_CATEGORIES)
    .map(([k, v]) => `<option value="${k}">${v.label}</option>`)
    .join('');
}

function toggleTrxCategoryVisibility() {
  const type = document.querySelector('input[name="trxType"]:checked')?.value || 'exp';
  const wrap = document.getElementById('trxCategoryWrap');
  if (wrap) wrap.classList.toggle('hidden', type !== 'exp');
}

function setTrxFilter(filter) {
  activeTrxFilter = filter;
  document.querySelectorAll('[data-trx-filter]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.trxFilter === filter);
  });
  renderCostAndGallery();
}

function inferExpenseCategory(trx) {
  if (trx.cat && EXP_CATEGORIES[trx.cat]) return trx.cat;
  const d = String(trx.d || '').toLowerCase();
  if (d.includes('ไถ') || d.includes('ตีเทือก') || d.includes('เตรียม')) return 'prep';
  if (d.includes('เมล็ด') || d.includes('พันธุ์')) return 'seed';
  if (d.includes('ปุ๋ย') || d.includes('ยูเรีย')) return 'fert';
  if (d.includes('ยา') || d.includes('ฮอร์โมน') || d.includes('พ่น') || d.includes('โดรน')) return 'chem';
  if (d.includes('น้ำ') || d.includes('น้ำมัน') || d.includes('สูบ')) return 'water';
  if (d.includes('เกี่ยว') || d.includes('แรงงาน') || d.includes('จ้าง') || d.includes('ขน')) return 'labor';
  return 'other';
}

function addTransaction(e) {
  e.preventDefault();
  const p = getP();
  if (!p) return;
  const type = document.querySelector('input[name="trxType"]:checked').value;
  const amount = Number(document.getElementById('trxAmt').value);
  if (!(amount > 0)) return showMsg('กรอกจำนวนเงินให้ถูกต้อง');
  const cat = type === 'exp' ? (document.getElementById('trxCategory')?.value || 'other') : 'income';
  p.trxs.push({
    id: Date.now(),
    t: type,
    cat,
    a: amount,
    d: document.getElementById('trxDesc').value.trim(),
    dt: dateISO(),
  });
  save();
  e.target.reset();
  toggleTrxCategoryVisibility();
  showMsg('บันทึกบัญชีแล้ว');
}

function addHarvestIncome(e) {
  e.preventDefault();
  const p = getP();
  if (!p) return;
  const kg = Number(document.getElementById('harvestYield').value);
  const price = Number(document.getElementById('harvestPrice').value);
  if (!(kg > 0 && price > 0)) return showMsg('กรอกผลผลิตและราคาให้ถูกต้อง');
  p.trxs.push({
    id: Date.now(),
    t: 'inc',
    cat: 'income',
    a: Math.round(kg * price),
    d: `ขายข้าว ${kg.toLocaleString('th-TH')} กก. (@${price} บ.)`,
    dt: dateISO(),
  });
  save();
  e.target.reset();
  showMsg('บันทึกรายได้ขายข้าวแล้ว');
}

function deleteTransaction(id) {
  const p = getP();
  if (!p) return;
  openConfirmModal({
    title: 'ลบรายการบัญชี?',
    message: 'ต้องการลบรายการรายรับ-รายจ่ายนี้หรือไม่?',
    confirmText: 'ลบรายการ',
    danger: true,
    onConfirm: () => {
      p.trxs = (p.trxs || []).filter((x) => Number(x.id) !== Number(id));
      save(true);
      showMsg('ลบรายการบัญชีแล้ว');
    },
  });
}

function renderSatelliteYieldEstimation() {
  const p = getP();
  const elPerRai = document.getElementById('yieldPerRai');
  const elTotal = document.getElementById('yieldTotalKg');
  const elIncome = document.getElementById('yieldEstIncome');
  const elBadge = document.getElementById('yieldEstBadge');
  const elNote = document.getElementById('yieldEstNote');
  if (!p || !elPerRai) return;

  const rai = totalRai();
  const baseYield = VARIETY_BASE_YIELD[p.variety] || 650;
  const price = Number(document.getElementById('yieldAssumedPrice')?.value) || 10.5;
  const rawNdvi = satelliteSurfaceData?.ndvi;
  const ndvi = isValidCoord(rawNdvi) ? Number(rawNdvi) : null;

  const vDays = (RICE_V[p.variety] && RICE_V[p.variety].days) || 120;
  const ageD = p.sowDate ? Math.floor((new Date() - new Date(p.sowDate + 'T00:00:00')) / 86400000) : null;
  const earlyStage = ageD !== null && ageD >= 0 && ageD / vDays < 0.4;
  const lateStage = ageD !== null && ageD / vDays >= 0.7;

  let factor = 1.0;
  let statusText = 'ประเมินตามเกณฑ์พันธุ์';
  let badgeClass = 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200';

  if (ndvi !== null && earlyStage) {
    statusText = `ข้าวยังอ่อน (NDVI ${ndvi.toFixed(2)}) ใช้ค่ามาตรฐานพันธุ์`;
  } else if (ndvi !== null) {
    if (ndvi < 0.25) { factor = 0.55; statusText = `NDVI ต่ำ (${ndvi.toFixed(2)})`; badgeClass = 'bg-rose-100 text-rose-800'; }
    else if (ndvi < 0.45) { factor = 0.80; statusText = `NDVI ปานกลาง (${ndvi.toFixed(2)})`; badgeClass = 'bg-amber-100 text-amber-800'; }
    else if (ndvi < 0.65) { factor = 1.00; statusText = `NDVI สมบูรณ์ดี (${ndvi.toFixed(2)})`; badgeClass = 'bg-emerald-100 text-emerald-800'; }
    else { factor = lateStage ? 1.0 : 1.12; statusText = `NDVI หนาแน่นมาก (${ndvi.toFixed(2)})`; badgeClass = 'bg-emerald-200 text-emerald-900'; }
  }

  const estPerRai = Math.round(baseYield * factor);
  const estTotalKg = Math.round(estPerRai * rai);
  _lastEstimatedTotalKg = estTotalKg;
  const estTons = estTotalKg / 1000;
  const estIncome = Math.round(estTotalKg * price);

  elPerRai.textContent = `${fmtNum(estPerRai)} กก.`;
  elTotal.textContent = estTotalKg >= 1000 ? `${fmtNum(estTons, 2)} ตัน` : `${fmtNum(estTotalKg)} กก.`;
  elIncome.textContent = `${fmtNum(estIncome)} ฿`;
  if (elBadge) {
    elBadge.textContent = statusText;
    elBadge.className = `text-[9px] font-bold rounded-full px-2.5 py-0.5 ${badgeClass}`;
  }
  const stageNote = earlyStage ? ' · ข้าวยังอายุน้อย NDVI ยังบอกผลผลิตไม่ได้' : lateStage ? ' · ช่วงข้าวโตเต็มที่ NDVI อิ่มตัว' : '';
  if (elNote) {
    elNote.textContent = (ndvi !== null
      ? `คำนวณจาก NDVI ล่าสุด (${ndvi.toFixed(2)}) · พันธุ์ ${RICE_V[p.variety]?.name || ''} พื้นที่ ${fmtNum(rai, 2)} ไร่`
      : `ยังไม่มีค่า NDVI · แสดงค่ามาตรฐานพันธุ์ ${RICE_V[p.variety]?.name || ''} บนพื้นที่ ${fmtNum(rai, 2)} ไร่`) + stageNote + ' · ประเมินเบื้องต้น';
  }
  updateBreakEvenDisplay();
}

function updateBreakEvenDisplay() {
  const p = getP();
  const elCostRai = document.getElementById('plCostPerRai');
  const elBreakEven = document.getElementById('plBreakEven');
  if (!p || !elCostRai || !elBreakEven) return;
  const rai = totalRai();
  const exp = (p.trxs || []).filter((x) => x.t === 'exp').reduce((s, x) => s + (Number(x.a) || 0), 0);
  elCostRai.textContent = (rai > 0 ? Math.round(exp / rai) : 0).toLocaleString('th-TH') + ' ฿ / ไร่';
  if (exp > 0 && _lastEstimatedTotalKg > 0) {
    const breakEvenPrice = exp / _lastEstimatedTotalKg;
    elBreakEven.textContent = `${fmtNum(breakEvenPrice, 2)} ฿ / กก.`;
  } else {
    elBreakEven.textContent = '—';
  }
}

function fillExpectedYieldToForm() {
  const yInput = document.getElementById('harvestYield');
  const pInput = document.getElementById('harvestPrice');
  const assumed = document.getElementById('yieldAssumedPrice')?.value || 10.5;
  if (yInput && _lastEstimatedTotalKg > 0) yInput.value = _lastEstimatedTotalKg;
  if (pInput) pInput.value = assumed;
  showMsg('ดึงค่าประมาณลงฟอร์มแล้ว กรุณาแก้เป็นตัวเลขขายจริงก่อนบันทึก');
}

function getPhotoEntry(raw) {
  if (!raw) return null;
  if (typeof raw === 'string') return { src: raw, date: '' };
  if (typeof raw === 'object' && raw.src) return { src: raw.src, date: raw.date || '' };
  return null;
}

function handlePhotoUpload(e, stageId) {
  const file = e.target.files?.[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) { showMsg('กรุณาเลือกไฟล์ภาพ'); e.target.value = ''; return; }
  if (file.size > 12 * 1024 * 1024) { showMsg('ภาพใหญ่เกิน 12 MB กรุณาเลือกภาพที่เล็กกว่า'); e.target.value = ''; return; }
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const maxSide = 1000;
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      const p = getP();
      if (!p) return;
      p.photos[stageId] = { src: canvas.toDataURL('image/jpeg', 0.72), date: dateISO() };
      saveLocal();
      renderCostAndGallery();
      if (_viewingPhotoStageId === stageId) openPhotoViewer(stageId);
      showMsg('บันทึกภาพในอุปกรณ์นี้แล้ว');
    };
    img.onerror = () => showMsg('เปิดไฟล์ภาพไม่สำเร็จ');
    img.src = ev.target.result;
  };
  reader.onerror = () => showMsg('อ่านไฟล์ภาพไม่สำเร็จ');
  reader.readAsDataURL(file);
  e.target.value = '';
}

function openPhotoViewer(stageId) {
  const p = getP();
  const stage = GALLERY_STAGES.find((s) => s.id === stageId);
  const entry = getPhotoEntry(p?.photos?.[stageId]);
  if (!stage || !entry) return;
  _viewingPhotoStageId = stageId;
  document.getElementById('photoViewerTitle').textContent = stage.title;
  document.getElementById('photoViewerDate').textContent = entry.date ? 'บันทึกเมื่อ ' + entry.date : 'บันทึกไว้ในอุปกรณ์นี้';
  document.getElementById('photoViewerImg').src = entry.src;
  document.getElementById('photoViewerModal').classList.remove('hidden');
}

function closePhotoViewer() {
  _viewingPhotoStageId = null;
  document.getElementById('photoViewerModal')?.classList.add('hidden');
}

function triggerPhotoReplaceFromViewer() {
  if (!_viewingPhotoStageId) return;
  const input = document.getElementById('photoReplaceInput');
  if (input) input.click();
}

function handlePhotoReplaceFromViewer(e) {
  if (!_viewingPhotoStageId) return;
  handlePhotoUpload(e, _viewingPhotoStageId);
}

function deletePhotoFromViewer() {
  const stageId = _viewingPhotoStageId;
  const p = getP();
  if (!stageId || !p) return;
  openConfirmModal({
    title: 'ลบรูปภาพนี้?',
    message: 'ต้องการลบรูปภาพออกจากสมุดภาพแปลงนาหรือไม่?',
    confirmText: 'ลบรูปภาพ',
    danger: true,
    onConfirm: () => {
      delete p.photos[stageId];
      saveLocal();
      closePhotoViewer();
      renderCostAndGallery();
      showMsg('ลบรูปภาพแล้ว');
    },
  });
}

function renderCostAndGallery() {
  const p = getP();
  if (!p) return;
  const r = totalRai();
  let exp = 0;
  let inc = 0;
  const catTotals = {};

  (p.trxs || []).forEach((x) => {
    const amt = Number(x.a) || 0;
    if (x.t === 'exp') {
      exp += amt;
      const cat = inferExpenseCategory(x);
      catTotals[cat] = (catTotals[cat] || 0) + amt;
    } else {
      inc += amt;
    }
  });

  // Render Category Breakdown
  const bdBox = document.getElementById('costBreakdownBox');
  if (bdBox) {
    const entries = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
    if (!entries.length) {
      bdBox.innerHTML = '<div class="text-[11px] text-slate-400 text-center py-2">ยังไม่มีรายจ่ายสำหรับสรุปสัดส่วน</div>';
    } else {
      bdBox.innerHTML = entries.map(([catKey, total]) => {
        const meta = EXP_CATEGORIES[catKey] || EXP_CATEGORIES.other;
        const pct = exp > 0 ? Math.round((total / exp) * 100) : 0;
        return `<div class="space-y-1"><div class="flex justify-between items-center text-[11px]"><span class="font-bold flex items-center gap-1.5"><i class="fa-solid ${meta.icon}" style="color:${meta.color}"></i>${meta.label}</span><span class="font-extrabold">${total.toLocaleString('th-TH')} ฿ <span class="text-[10px] font-medium text-slate-400">(${pct}%)</span></span></div><div class="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden"><div class="h-full rounded-full transition-all duration-500" style="width:${pct}%;background:${meta.color}"></div></div></div>`;
      }).join('');
    }
  }

  // Render filtered transactions
  const listItems = (p.trxs || []).slice().reverse().filter((x) => activeTrxFilter === 'all' || x.t === activeTrxFilter);
  const html = listItems.map((x) => {
    const isInc = x.t === 'inc';
    const catMeta = isInc
      ? { label: 'รายรับ', icon: 'fa-sack-dollar', bg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' }
      : (EXP_CATEGORIES[inferExpenseCategory(x)] || EXP_CATEGORIES.other);
    return `<div class="py-3 flex justify-between items-center gap-2 text-xs"><div class="flex items-center gap-2.5 min-w-0"><div class="w-8 h-8 rounded-xl ${catMeta.bg} flex items-center justify-center shrink-0"><i class="fa-solid ${catMeta.icon} text-xs"></i></div><div class="min-w-0"><div class="font-bold truncate">${escapeHTML(x.d)}</div><div class="text-[10px] text-slate-400">${escapeHTML(catMeta.label)} · ${escapeHTML(x.dt)}</div></div></div><div class="flex items-center gap-2 shrink-0"><span class="font-black ${isInc ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}">${isInc ? '+' : '-'}${Number(x.a).toLocaleString('th-TH')} ฿</span><button type="button" onclick="deleteTransaction(${Number(x.id)})" title="ลบรายการ" class="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 flex items-center justify-center transition"><i class="fa-solid fa-trash-can text-[10px]"></i></button></div></div>`;
  }).join('');

  document.getElementById('transactionList').innerHTML = html || '<div class="text-slate-400 text-xs text-center py-4">ยังไม่มีรายการในหมวดนี้</div>';
  const net = inc - exp;
  document.getElementById('plTotalExp').innerText = exp.toLocaleString('th-TH') + ' ฿';
  document.getElementById('plTotalInc').innerText = inc.toLocaleString('th-TH') + ' ฿';
  document.getElementById('plNetProfit').innerText = net.toLocaleString('th-TH') + ' ฿';
  document.getElementById('plNetProfit').className = 'text-2xl sm:text-3xl font-black ' + (net < 0 ? 'text-rose-400' : 'text-amber-300');
  document.getElementById('plProfitPerRai').innerText = (r ? Math.round(net / r) : 0).toLocaleString('th-TH') + ' ฿ / ไร่';

  // Render Photo Gallery (supports lightbox + delete + replace)
  const gh = GALLERY_STAGES.map((st) => {
    const entry = getPhotoEntry(p.photos?.[st.id]);
    if (entry) {
      return `<div onclick="openPhotoViewer('${st.id}')" class="relative bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden aspect-square cursor-pointer group"><img src="${entry.src}" alt="${escapeHTML(st.title)}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300"><div class="absolute top-2 right-2 bg-black/55 backdrop-blur-sm text-white w-7 h-7 rounded-full flex items-center justify-center text-[10px]"><i class="fa-solid fa-expand"></i></div><div class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-2.5 pt-8"><div class="text-white text-xs font-bold">${st.title}</div>${entry.date ? `<div class="text-white/75 text-[9px]">${escapeHTML(entry.date)}</div>` : ''}</div></div>`;
    }
    return `<label class="relative bg-slate-50 dark:bg-slate-900/60 border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-emerald-400 rounded-2xl overflow-hidden aspect-square flex flex-col items-center justify-center cursor-pointer transition group"><div class="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xl mb-2 group-hover:scale-110 transition"><i class="fa-solid ${st.icon}"></i></div><div class="text-xs font-bold text-slate-700 dark:text-slate-200">${st.title}</div><div class="text-[10px] text-slate-400 mt-0.5">แตะเพื่อเพิ่มรูป</div><input type="file" accept="image/*" class="hidden" onchange="handlePhotoUpload(event,'${st.id}')"></label>`;
  }).join('');
  document.getElementById('photoGalleryGrid').innerHTML = gh;

  renderSatelliteYieldEstimation();
  renderSeasonArchive();
}

// ============================================================================
// Plot CRUD, Settings & Backup/Restore
// ============================================================================
function openAddPlotModal() {
  document.getElementById('plotSelectModal')?.classList.add('hidden');
  const dateInput = document.getElementById('newSowDate');
  if (dateInput && !dateInput.value) dateInput.value = dateISO();
  document.getElementById('addPlotModal')?.classList.remove('hidden');
}

function renderPlotSelector() {
  const list = document.getElementById('modalPlotList');
  if (!list) return;
  const html = state.plots.map((pl) => {
    const active = pl.id === state.currPlot;
    const v = RICE_V[pl.variety]?.name || 'ไม่ระบุ';
    const pinned = isPlotPinned(pl);
    const bounded = Array.isArray(pl.boundaryPoints) && pl.boundaryPoints.length >= 3;
    return `<button type="button" onclick="selectPlot('${escapeHTML(pl.id)}','dashboard')" class="w-full text-left p-4 rounded-2xl border-2 transition ${active ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-emerald-300'} flex justify-between items-center gap-3"><div class="min-w-0"><div class="font-extrabold text-sm truncate">${escapeHTML(pl.name)}</div><div class="text-[11px] text-slate-500 mt-0.5">${escapeHTML(v)} · ${pl.rai} ไร่ ${pl.ngan} งาน ${pl.wah} ตร.ว.</div><div class="text-[10px] mt-1 font-bold ${pinned || bounded ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}"><i class="fa-solid ${bounded ? 'fa-draw-polygon' : pinned ? 'fa-location-dot' : 'fa-location-crosshairs'} mr-1"></i>${bounded ? 'ตีขอบแปลงแล้ว' : pinned ? 'ปักหมุดแล้ว' : 'ยังไม่ได้ปักหมุด'}</div></div>${active ? '<i class="fa-solid fa-circle-check text-emerald-500 text-xl shrink-0"></i>' : ''}</button>`;
  }).join('');
  list.innerHTML = html || '<div class="text-center text-xs text-slate-500 py-5">ยังไม่มีแปลงนา กรุณากดเพิ่มแปลงนา</div>';
}

function renderSettings() {
  const p = getP();
  if (!p) return;
  document.getElementById('setPlotName').value = p.name || '';
  document.getElementById('setRai').value = p.rai ?? 0;
  document.getElementById('setNgan').value = p.ngan ?? 0;
  document.getElementById('setWah').value = p.wah ?? 0;
  document.getElementById('setVariety').value = p.variety || 'pathum1';
  const soilSelect = document.getElementById('setSoilType');
  if (soilSelect) soilSelect.value = p.soilType || 'unknown';
  document.getElementById('setSowDate').value = p.sowDate || dateISO();
  updateMapStatus();
  updateNotificationStatusUI();
}

function savePlotSettings(e) {
  e.preventDefault();
  const p = getP();
  if (!p) return;
  p.name = document.getElementById('setPlotName').value.trim();
  p.rai = Number(document.getElementById('setRai').value);
  p.ngan = Number(document.getElementById('setNgan').value);
  p.wah = Number(document.getElementById('setWah').value);
  p.variety = document.getElementById('setVariety').value;
  p.soilType = document.getElementById('setSoilType')?.value || 'unknown';
  p.sowDate = document.getElementById('setSowDate').value;
  save(true);
  showMsg('บันทึกการตั้งค่าแล้ว');
  switchTab('dashboard');
}

function createNewPlot(e) {
  e.preventDefault();
  const name = document.getElementById('newPlotName').value.trim();
  if (!name) return;
  const id = 'p' + Date.now();
  state.plots.push({
    ...createPlotDefaults(),
    id,
    name,
    rai: Number(document.getElementById('newRai').value || 0),
    ngan: Number(document.getElementById('newNgan').value || 0),
    wah: Number(document.getElementById('newWah').value || 0),
    variety: document.getElementById('newVariety').value || 'pathum1',
    soilType: document.getElementById('newSoilType')?.value || 'unknown',
    sowDate: document.getElementById('newSowDate').value || dateISO(),
  });
  state.currPlot = id;
  mapMeasurePoints = [];
  mapMode = 'pin';
  if (mapDrawLayer) mapDrawLayer.clearLayers();
  clearNdviLayer(false);
  mapNeedsFit = true;
  mapViewAll = false;
  document.getElementById('addPlotModal').classList.add('hidden');
  e.target.reset();
  save(true);
  showMsg('เพิ่มแปลงนาแล้ว ไปที่แท็บแผนที่เพื่อปักหมุดหรือตีขอบแปลง');
  switchTab('map');
}

function deletePlot() {
  if (state.plots.length <= 1) return showMsg('ต้องมีอย่างน้อย 1 แปลงนาในระบบ');
  const p = getP();
  openConfirmModal({
    title: 'ยืนยันการลบแปลงนา?',
    message: `ต้องการลบแปลง “${p?.name || ''}” รวมทั้งประวัติน้ำ ยา บัญชี และขอบแปลงทั้งหมดหรือไม่?`,
    confirmText: 'ลบแปลงนี้',
    danger: true,
    onConfirm: () => {
      state.plots = state.plots.filter((pl) => pl.id !== state.currPlot);
      state.currPlot = state.plots[0].id;
      mapMeasurePoints = [];
      mapMode = 'pin';
      if (mapDrawLayer) mapDrawLayer.clearLayers();
      clearNdviLayer(false);
      mapNeedsFit = true;
      mapViewAll = false;
      save(true);
      showMsg('ลบแปลงนาเรียบร้อย');
      switchTab('dashboard');
    },
  });
}

function exportFarmData() {
  try {
    const payload = { app: 'smart-rice-farm', version: 1, exportedAt: new Date().toISOString(), farmData: state };
    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'smart-farm-backup-' + dateISO() + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    showMsg('ส่งออกไฟล์สำรองแล้ว');
  } catch (err) {
    console.error(err);
    showMsg('ส่งออกไม่สำเร็จ');
  }
}

function importFarmData(e) {
  const file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;
  if (file.size > 40 * 1024 * 1024) { showMsg('ไฟล์ใหญ่เกินไป'); return; }
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const obj = JSON.parse(reader.result);
      const data = obj && obj.farmData ? obj.farmData : obj;
      if (!data || !Array.isArray(data.plots)) throw new Error('format');
      openConfirmModal({
        title: `นำเข้าข้อมูล ${data.plots.length} แปลง?`,
        message: 'ข้อมูลแปลงทั้งหมดในบัญชีนี้จะถูกแทนที่ด้วยข้อมูลในไฟล์ (แนะนำให้ส่งออกไฟล์สำรองปัจจุบันก่อน)',
        confirmText: 'นำเข้าข้อมูล',
        danger: true,
        onConfirm: () => {
          state = normalizeState({ ...data, theme: state.theme });
          mapMeasurePoints = [];
          mapMode = 'pin';
          if (mapDrawLayer) mapDrawLayer.clearLayers();
          clearNdviLayer(false);
          mapNeedsFit = true;
          mapViewAll = false;
          save(true);
          switchTab('dashboard');
          showMsg('นำเข้าข้อมูลเรียบร้อยแล้ว');
        },
      });
    } catch (err) {
      console.warn(err);
      showMsg('ไฟล์ไม่ถูกต้อง นำเข้าไม่ได้');
    }
  };
  reader.onerror = () => showMsg('อ่านไฟล์ไม่สำเร็จ');
  reader.readAsText(file);
}

// ============================================================================
// Digital Leaf Color Chart (LCC) & Field Scouting Log
// ============================================================================
const LCC_LEVELS = [
  { level: 2, color: '#93bf3e', name: 'ระดับ 2', sub: 'เขียวเหลือง', tag: 'ขาด N มาก' },
  { level: 3, color: '#6fa632', name: 'ระดับ 3', sub: 'เขียวตองอ่อน', tag: 'เริ่มขาด N' },
  { level: 4, color: '#4d8527', name: 'ระดับ 4', sub: 'เขียวมาตรฐาน', tag: 'พอดี' },
  { level: 5, color: '#2f611b', name: 'ระดับ 5', sub: 'เขียวเข้มจัด', tag: 'N สูง/เฝือใบ' },
];

const SCOUT_PRESETS = {
  disease: [
    'โรคไหม้ใบข้าว (แผลรูปตา)',
    'โรคไหม้คอรวง',
    'โรคขอบใบแห้ง (แบคทีเรีย)',
    'โรคกาบใบแห้ง',
    'โรคใบสีส้ม / โรคจู๋',
  ],
  pest: [
    'เพลี้ยกระโดดสีน้ำตาล',
    'หนอนกอข้าว',
    'หนอนห่อใบข้าว',
    'แมลงสิง (ช่วงเป็นน้ำนม)',
    'เพลี้ยไฟ (ระยะกล้า)',
  ],
  weed: [
    'หญ้าข้าวนก / หญ้าดอกขาว (ใบแคบ)',
    'กกขนาก / หนวดปลาดุก (กก)',
    'เทียนนา / ผักปอดนา (ใบกว้าง)',
    'ข้าวดีด / ข้าวเด้ง',
    'หอยเชอรี่',
  ],
};

function selectLccLevel(level) {
  _selectedLccLevel = Number(level) || 3;
  renderLccModule();
}

function getRecentHighRiskScout(p) {
  if (!p || !Array.isArray(p.scoutLogs)) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = p.scoutLogs.length - 1; i >= 0; i--) {
    const log = p.scoutLogs[i];
    if (log.sev !== 'med' && log.sev !== 'high') continue;
    const d = new Date(log.d + 'T00:00:00');
    const ageDays = Math.round((today - d) / 86400000);
    if (Number.isFinite(ageDays) && ageDays >= 0 && ageDays <= 10) return { ...log, ageDays };
  }
  return null;
}

function computeLccRecommendation(p, level) {
  const v = RICE_V[p.variety] || { name: 'ไม่ระบุ', days: 120 };
  const rai = totalRai(p);
  const isSens = (RICE_SENSITIVITY[p.variety] || 'insensitive') === 'sensitive';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const age = Math.floor((today - new Date(p.sowDate + 'T00:00:00')) / 86400000);
  const headingCutoff = Math.max(55, v.days - 35);

  const activeThreat = getRecentHighRiskScout(p);
  const nSensitiveThreat = activeThreat && /ไหม้|ขอบใบแห้ง|กาบใบแห้ง|เพลี้ยกระโดด/.test(String(activeThreat.target || ''));

  let status = '';
  let tone = 'green';
  let minRate = 0;
  let maxRate = 0;
  let detail = '';

  if (age < 14) {
    status = 'ข้าวยังเล็ก — ยังไม่ใช้ LCC ตัดสินใจใส่ยูเรีย';
    tone = 'slate';
    detail = 'ระยะต้นกล้าอายุน้อยกว่า 14 วัน ใบข้าวยังบางและสีอ่อนตามธรรมชาติ ควรเริ่มเทียบสีใบตั้งแต่อายุ 20–25 วันขึ้นไปจนถึงระยะตั้งท้อง';
  } else if (age > headingCutoff) {
    status = 'เลยระยะใส่ปุ๋ยไนโตรเจนแล้ว — งดใส่ยูเรีย';
    tone = 'amber';
    detail = `ข้าวอายุ ${age} วัน เข้าสู่ระยะออกรวง–สุกแก่ การใส่ยูเรียช่วงนี้ไม่เพิ่มผลผลิตและเสี่ยงโรคไหม้คอรวง เมล็ดลีบ หรือข้าวสุกช้า`;
  } else if (level >= 5) {
    status = 'ใบเขียวเข้มจัด — ห้ามใส่ยูเรียเพิ่มเด็ดขาด';
    tone = 'rose';
    detail = 'ต้นข้าวได้รับไนโตรเจนสูงเกินพอ (เสี่ยงอาการเฝือใบ ต้นล้มง่าย โรคไหม้ และเพลี้ยกระโดดสีน้ำตาลระบาด) งดหว่านยูเรียรอบนี้ทันทีเพื่อลดต้นทุนและความเสี่ยงโรค';
  } else if (level === 4) {
    status = 'สีใบเหมาะสมดี — งดใส่ยูเรียเพิ่ม (ประหยัดต้นทุน)';
    tone = 'green';
    detail = 'ความเขียวระดับ 4 ถือว่าเพียงพอต่อการสังเคราะห์แสงแล้วตามแนวทางกรมการข้าว ยังไม่ต้องเติมยูเรีย ให้ตรวจซ้ำอีก 7–10 วัน';
  } else if (nSensitiveThreat) {
    status = 'ชะลอการใส่ยูเรียชั่วคราว (พบโรค/แมลงเฝ้าระวัง)';
    tone = 'rose';
    detail = `แม้สีใบอยู่ระดับ ${level} แต่พบ “${activeThreat.target}” ระดับ${activeThreat.sev === 'high' ? 'รุนแรง' : 'ปานกลาง'} เมื่อ ${activeThreat.ageDays === 0 ? 'วันนี้' : activeThreat.ageDays + ' วันก่อน'} การใส่ยูเรียตอนนี้จะเร่งให้โรคไหม้/เพลี้ยกระโดดลุกลามหนัก ควรจัดการโรคหรือแมลงให้สงบก่อนแล้วค่อยประเมินซ้ำ`;
  } else if (level === 3) {
    minRate = isSens ? 5 : 8;
    maxRate = isSens ? 7 : 10;
    status = `เริ่มขาดไนโตรเจน — แนะนำยูเรีย ${minRate}–${maxRate} กก./ไร่`;
    tone = 'amber';
    detail = `พันธุ์${isSens ? 'ไวต่อช่วงแสง' : 'ไม่ไวต่อช่วงแสง'} อายุ ${age} วัน สีใบอ่อนกว่าเกณฑ์มาตรฐานเล็กน้อย แนะนำหว่านปุ๋ยยูเรีย (46-0-0) อัตรา ${minRate}–${maxRate} กก./ไร่ (รวมทั้งแปลงประมาณ ${fmtNum(minRate * rai, 1)}–${fmtNum(maxRate * rai, 1)} กก.) โดยรักษาระดับน้ำตื้นและไม่ให้น้ำไหลออก`;
  } else {
    minRate = isSens ? 7 : 11;
    maxRate = isSens ? 10 : 15;
    status = `ขาดไนโตรเจนชัดเจน — แนะนำยูเรีย ${minRate}–${maxRate} กก./ไร่`;
    tone = 'amber';
    detail = `พันธุ์${isSens ? 'ไวต่อช่วงแสง' : 'ไม่ไวต่อช่วงแสง'} อายุ ${age} วัน ใบเหลืองอ่อน (ระดับ 2) แนะนำเติมปุ๋ยยูเรีย (46-0-0) อัตรา ${minRate}–${maxRate} กก./ไร่ (รวมทั้งแปลงประมาณ ${fmtNum(minRate * rai, 1)}–${fmtNum(maxRate * rai, 1)} กก.) และตรวจด้วยว่ารากเน่า ดินเปรี้ยว หรือขาดน้ำร่วมด้วยหรือไม่`;
  }

  return { status, tone, minRate, maxRate, rai, age, isSens, detail };
}

function renderLccModule() {
  const p = getP();
  const grid = document.getElementById('lccSwatchesGrid');
  const box = document.getElementById('lccAdviceBox');
  const badge = document.getElementById('lccStageBadge');
  const histEl = document.getElementById('lccHistoryList');
  if (!p || !grid || !box) return;

  const rec = computeLccRecommendation(p, _selectedLccLevel);
  if (badge) {
    badge.textContent = `อายุ ${Math.max(0, rec.age)} วัน · ${rec.isSens ? 'ไวแสง' : 'ไม่ไวแสง'}`;
  }

  grid.innerHTML = LCC_LEVELS.map((it) => {
    const active = it.level === _selectedLccLevel;
    return `<button type="button" onclick="selectLccLevel(${it.level})" style="background-color:${it.color}" class="lcc-swatch ${active ? 'active' : ''}">
      <div class="flex items-center justify-between w-full px-1">
        <span class="text-[10px] font-black bg-black/25 px-1.5 py-0.5 rounded-md">${it.level}</span>
        ${active ? '<i class="fa-solid fa-circle-check text-amber-300 text-sm drop-shadow"></i>' : ''}
      </div>
      <div class="mt-2">
        <div class="text-xs font-extrabold drop-shadow-sm">${it.name}</div>
        <div class="text-[10px] opacity-90">${it.sub}</div>
      </div>
      <span class="mt-1.5 text-[9px] font-bold bg-black/25 px-2 py-0.5 rounded-full">${it.tag}</span>
    </button>`;
  }).join('');

  box.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <span class="text-[11px] font-bold text-slate-500">ผลประเมินแถบสีระดับ ${_selectedLccLevel}</span>
      <span class="text-[10px] font-black rounded-full px-2.5 py-0.5 ${toneBadgeClass(rec.tone)}">${escapeHTML(rec.status)}</span>
    </div>
    <p class="text-xs leading-relaxed text-slate-700 dark:text-slate-200">${escapeHTML(rec.detail)}</p>
    ${rec.maxRate > 0 ? `<div class="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-2.5 text-[11px] font-bold text-emerald-900 dark:text-emerald-200"><i class="fa-solid fa-sack-xmark mr-1.5 text-emerald-600"></i>ปริมาณยูเรีย 46-0-0 รวมแปลง (${fmtNum(rec.rai, 2)} ไร่): <b>${fmtNum(rec.minRate * rec.rai, 1)}–${fmtNum(rec.maxRate * rec.rai, 1)} กก.</b></div>` : ''}
  `;

  if (histEl) {
    const logs = (p.lccLogs || []).slice().reverse();
    histEl.innerHTML = logs.map((l) => {
      const meta = LCC_LEVELS.find((x) => x.level === Number(l.lv)) || LCC_LEVELS[1];
      return `<div class="bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/80 rounded-xl p-2.5 flex justify-between items-center gap-2 text-xs">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="w-7 h-7 rounded-lg shrink-0 flex items-center justify-center text-white font-black text-xs shadow-sm" style="background:${meta.color}">${meta.level}</span>
          <div class="min-w-0">
            <div class="font-bold truncate">${escapeHTML(meta.name)} (${escapeHTML(meta.sub)}) · <span class="text-emerald-700 dark:text-emerald-400">${escapeHTML(l.rec || '')}</span></div>
            <div class="text-[10px] text-slate-400">บันทึกวันที่ ${escapeHTML(l.d)} (อายุข้าว ${Number(l.age) || 0} วัน)</div>
          </div>
        </div>
        <button type="button" onclick="deleteLccLog(${Number(l.id)})" class="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 flex items-center justify-center shrink-0 transition"><i class="fa-solid fa-trash-can text-[11px]"></i></button>
      </div>`;
    }).join('') || '<div class="text-slate-400 text-xs text-center py-2">ยังไม่มีประวัติการเทียบสีใบข้าว</div>';
  }
}

function saveLccReading() {
  const p = getP();
  if (!p) return;
  const rec = computeLccRecommendation(p, _selectedLccLevel);
  const today = dateISO();
  p.lccLogs = (p.lccLogs || []).filter((x) => x.d !== today);
  p.lccLogs.push({
    id: Date.now(),
    d: today,
    lv: _selectedLccLevel,
    age: Math.max(0, rec.age),
    rec: rec.maxRate > 0 ? `แนะนำยูเรีย ${rec.minRate}–${rec.maxRate} กก./ไร่` : 'งดใส่ยูเรียเพิ่ม',
  });
  save(true);
  showMsg('บันทึกผลเทียบสีใบข้าววันนี้แล้ว');
}

function deleteLccLog(id) {
  const p = getP();
  if (!p) return;
  openConfirmModal({
    title: 'ลบประวัติเทียบสีใบข้าว?',
    message: 'ต้องการลบรายการเทียบสีใบนี้หรือไม่?',
    confirmText: 'ลบรายการ',
    danger: true,
    onConfirm: () => {
      p.lccLogs = (p.lccLogs || []).filter((x) => Number(x.id) !== Number(id));
      save(true);
      showMsg('ลบประวัติเทียบสีใบแล้ว');
    },
  });
}

function updateScoutPresets() {
  const cat = document.getElementById('scoutCategory')?.value || 'disease';
  const dl = document.getElementById('scoutPresets');
  if (!dl) return;
  const items = SCOUT_PRESETS[cat] || SCOUT_PRESETS.disease;
  dl.innerHTML = items.map((x) => `<option value="${escapeHTML(x)}">`).join('');
}

function getScoutIpmAdvice(cat, target, sev) {
  const t = String(target || '');
  if (sev === 'none') {
    return { tone: 'green', title: 'แปลงปกติ ไม่พบความเสียหาย', text: 'เดินสำรวจต่อเนื่องทุก 5–7 วัน รักษาระดับน้ำและไม่ใส่ไนโตรเจนเกินความจำเป็นเพื่อรักษาสมดุลศัตรูธรรมชาติ' };
  }
  let tip = 'ติดตามความหนาแน่นทุก 3–5 วัน หากเกินระดับเศรษฐกิจให้ปรึกษาเจ้าหน้าที่เกษตรและเลือกใช้เฉพาะสารที่ขึ้นทะเบียนกับข้าวตามฉลาก';
  if (t.includes('ไหม้')) {
    tip = 'งดหว่านปุ๋ยยูเรียทันที ลดความอับชื้นและรักษาระดับน้ำไม่ให้แปลงขาดน้ำ กรมการข้าวแนะนำเฝ้าระวังใกล้ชิดเมื่อพบแผลโรคไหม้เกิน ~5% ของพื้นที่ใบ หากจำเป็นต้องใช้สารป้องกันกำจัดเชื้อรา ให้ตรวจทะเบียนฉลากและระยะเว้นก่อนเก็บเกี่ยว';
  } else if (t.includes('เพลี้ยกระโดด')) {
    tip = 'แหวกกอตรวจโคนต้นข้าว งดใส่ปุ๋ยไนโตรเจนสูงและห้ามใช้สารกลุ่มไพรีทรอยด์สังเคราะห์ในนาข้าวเพราะทำลายศัตรูธรรมชาติและกระตุ้นเพลี้ยระบาดเพิ่ม หากพบเกินเกณฑ์ (เฉลี่ย >10 ตัว/กอ หรือเริ่มมีอาการไหม้หย่อม) ให้ระบายน้ำสลับเปียกแห้งและปรึกษาเจ้าหน้าที่';
  } else if (t.includes('ขอบใบแห้ง')) {
    tip = 'เป็นโรคจากแบคทีเรีย (มักระบาดหลังฝนลมแรง) งดใส่ปุ๋ยไนโตรเจนเพิ่มทันที ไม่ระบายน้ำจากแปลงที่เป็นโรคไหลผ่านแปลงข้างเคียง สารกำจัดเชื้อราทั่วไปใช้ไม่ได้ผลกับแบคทีเรีย';
  } else if (t.includes('หนอนกอ') || t.includes('หนอนห่อใบ')) {
    tip = 'อนุรักษ์แมงมุมและแตนเบียนในแปลง งดใส่ยูเรียมากเกินไป หนอนห่อใบในช่วงข้าวแตกกอต้นข้าวมักฟื้นใบใหม่เองได้หากทำลายไม่เกิน 15% แต่ควรระวังช่วงใบธง';
  } else if (t.includes('ข้าวดีด') || t.includes('หญ้า') || cat === 'weed') {
    tip = 'ตัดรวงข้าวดีดหรือถอนวัชพืชก่อนติดเมล็ดเพื่อลดการสะสมเมล็ดพันธุ์ในดินฤดูถัดไป หากใช้สารกำจัดวัชพืชต้องตรงชนิดใบแคบ/ใบกว้าง/กก และตรงอายุข้าวบนฉลาก';
  } else if (t.includes('หอยเชอรี่')) {
    tip = 'รักษาระดับน้ำตื้นช่วงต้นกล้า เก็บตัวหอยและกลุ่มไข่สีชมพูทำลาย และใส่ตะแกรงกั้นทางน้ำเข้าแปลง';
  }
  const sevTitle = sev === 'high' ? 'ระบาดรุนแรง (>15%) — ต้องรีบจัดการ' : sev === 'med' ? 'ปานกลาง (5–15%) — เฝ้าระวังใกล้ชิด' : 'พบเล็กน้อย (<5%) — ติดตามต่อเนื่อง';
  const tone = sev === 'high' ? 'rose' : sev === 'med' ? 'amber' : 'sky';
  return { tone, title: `${t} · ${sevTitle}`, text: tip };
}

function addScoutingLog(e) {
  e.preventDefault();
  const p = getP();
  if (!p) return;
  const cat = document.getElementById('scoutCategory').value;
  const target = document.getElementById('scoutTarget').value.trim();
  const sev = document.getElementById('scoutSeverity').value;
  const note = document.getElementById('scoutNote').value.trim();
  if (!target) return showMsg('กรุณาระบุสิ่งที่สำรวจพบ');

  p.scoutLogs = p.scoutLogs || [];
  p.scoutLogs.push({
    id: Date.now(),
    d: dateISO(),
    cat,
    target,
    sev,
    note,
  });
  save(true);
  document.getElementById('scoutTarget').value = '';
  document.getElementById('scoutNote').value = '';
  showMsg('บันทึกผลสำรวจโรค/แมลงแล้ว');
}

function deleteScoutLog(id) {
  const p = getP();
  if (!p) return;
  openConfirmModal({
    title: 'ลบบันทึกการสำรวจแปลง?',
    message: 'ต้องการลบประวัติการสำรวจรายการนี้หรือไม่?',
    confirmText: 'ลบรายการ',
    danger: true,
    onConfirm: () => {
      p.scoutLogs = (p.scoutLogs || []).filter((x) => Number(x.id) !== Number(id));
      save(true);
      showMsg('ลบบันทึกการสำรวจแล้ว');
    },
  });
}

function renderScoutingModule() {
  const p = getP();
  const advBox = document.getElementById('scoutAdviceBox');
  const histEl = document.getElementById('scoutHistoryList');
  if (!p || !histEl) return;

  const logs = (p.scoutLogs || []).slice().reverse();
  if (advBox) {
    if (logs.length) {
      const latest = logs[0];
      const adv = getScoutIpmAdvice(latest.cat, latest.target, latest.sev);
      const cls = adv.tone === 'rose'
        ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
        : adv.tone === 'amber'
          ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
          : adv.tone === 'green'
            ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
            : 'bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800 text-sky-900 dark:text-sky-200';
      advBox.className = `mt-3.5 rounded-2xl border p-3.5 text-xs ${cls}`;
      advBox.innerHTML = `<div class="font-extrabold mb-1"><i class="fa-solid fa-shield-heart mr-1.5"></i>คำแนะนำจัดการล่าสุด: ${escapeHTML(adv.title)}</div><div class="text-[11px] leading-relaxed">${escapeHTML(adv.text)}</div>`;
      advBox.classList.remove('hidden');
    } else {
      advBox.classList.add('hidden');
    }
  }

  const sevMeta = {
    none: { label: 'ปกติ', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' },
    low: { label: 'เล็กน้อย <5%', cls: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300' },
    med: { label: 'ปานกลาง 5–15%', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' },
    high: { label: 'รุนแรง >15%', cls: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300' },
  };
  const catIcon = { disease: 'fa-virus', pest: 'fa-locust', weed: 'fa-plant-wilt' };

  histEl.innerHTML = logs.map((l) => {
    const sm = sevMeta[l.sev] || sevMeta.low;
    const ic = catIcon[l.cat] || 'fa-magnifying-glass';
    return `<div class="bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/80 rounded-xl p-3 flex justify-between items-center gap-2 text-xs">
      <div class="flex items-start gap-2.5 min-w-0">
        <div class="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0 mt-0.5"><i class="fa-solid ${ic}"></i></div>
        <div class="min-w-0">
          <div class="font-extrabold truncate">${escapeHTML(l.target)}</div>
          ${l.note ? `<div class="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">${escapeHTML(l.note)}</div>` : ''}
          <div class="text-[10px] text-slate-400 mt-0.5">สำรวจเมื่อ ${escapeHTML(l.d)}</div>
        </div>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <span class="px-2 py-0.5 rounded-full font-bold text-[10px] ${sm.cls}">${sm.label}</span>
        <button type="button" onclick="deleteScoutLog(${Number(l.id)})" class="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 flex items-center justify-center transition"><i class="fa-solid fa-trash-can text-[11px]"></i></button>
      </div>
    </div>`;
  }).join('') || '<div class="text-slate-400 text-xs text-center py-2">ยังไม่มีประวัติการสำรวจโรคและแมลง</div>';
}

function renderDashboardScoutingAlert() {
  const el = document.getElementById('dashScoutingAlert');
  if (!el) return;
  const threat = getRecentHighRiskScout(getP());
  if (!threat) {
    el.classList.add('hidden');
    return;
  }
  const adv = getScoutIpmAdvice(threat.cat, threat.target, threat.sev);
  const cls = threat.sev === 'high'
    ? 'bg-rose-50 dark:bg-rose-950/35 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
    : 'bg-amber-50 dark:bg-amber-950/35 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200';
  el.className = `rounded-2xl border p-4 ${cls}`;
  el.innerHTML = `
    <div class="flex items-center justify-between gap-2 mb-1.5">
      <div class="text-xs font-extrabold flex items-center gap-1.5"><i class="fa-solid fa-triangle-exclamation"></i>แจ้งเตือนผลสำรวจแปลง: ${escapeHTML(threat.target)}</div>
      <span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-white/75 dark:bg-black/30">${threat.ageDays === 0 ? 'วันนี้' : threat.ageDays + ' วันก่อน'}</span>
    </div>
    <p class="text-[11px] leading-relaxed">${escapeHTML(adv.text)}</p>
    <button type="button" onclick="switchTab('water');setTimeout(()=>document.getElementById('scoutingCard')?.scrollIntoView({behavior:'smooth'}),150)" class="mt-2.5 text-[11px] font-extrabold underline">เปิดสมุดสำรวจโรค/แมลง →</button>
  `;
  el.classList.remove('hidden');
}

// ============================================================================
// Multi-Season Archive & Profit Comparison
// ============================================================================
function suggestSeasonName(sowDateStr) {
  const d = sowDateStr ? new Date(sowDateStr + 'T12:00:00') : new Date();
  const month = d.getMonth() + 1;
  const thaiYear = d.getFullYear() + 543;
  const isWetSeason = month >= 5 && month <= 10;
  return `${isWetSeason ? 'นาปี' : 'นาปรัง'} ${thaiYear}`;
}

function inferHarvestedKgFromTrxs(trxs) {
  let totalKg = 0;
  (trxs || []).forEach((x) => {
    if (x.t !== 'inc') return;
    const m = String(x.d || '').match(/ขายข้าว\s*([\d,]+(?:\.\d+)?)\s*กก/);
    if (m) {
      const n = Number(m[1].replace(/,/g, ''));
      if (Number.isFinite(n) && n > 0) totalKg += n;
    }
  });
  return Math.round(totalKg);
}

function openEndSeasonModal() {
  const p = getP();
  if (!p) return;
  const modal = document.getElementById('endSeasonModal');
  if (!modal) return;

  const rai = totalRai(p);
  const exp = (p.trxs || []).filter((x) => x.t === 'exp').reduce((s, x) => s + (Number(x.a) || 0), 0);
  const inc = (p.trxs || []).filter((x) => x.t === 'inc').reduce((s, x) => s + (Number(x.a) || 0), 0);
  const net = inc - exp;
  const inferredKg = inferHarvestedKgFromTrxs(p.trxs);

  document.getElementById('endSeasonLabel').value = suggestSeasonName(p.sowDate);
  document.getElementById('endSeasonActualKg').value = inferredKg > 0 ? inferredKg : '';
  const nextVar = document.getElementById('nextSeasonVariety');
  if (nextVar) nextVar.value = p.variety || 'pathum1';
  document.getElementById('nextSeasonSowDate').value = dateISO();

  document.getElementById('endSeasonSummaryBox').innerHTML = `
    <div class="flex justify-between"><span>แปลง / พันธุ์เดิม:</span><b>${escapeHTML(p.name)} · ${escapeHTML(RICE_V[p.variety]?.name || p.variety)}</b></div>
    <div class="flex justify-between"><span>พื้นที่ / วันหว่าน:</span><b>${fmtNum(rai, 2)} ไร่ · เริ่ม ${escapeHTML(p.sowDate)}</b></div>
    <div class="flex justify-between text-rose-600 dark:text-rose-400"><span>รวมรายจ่ายรอบนี้:</span><b>${exp.toLocaleString('th-TH')} ฿</b></div>
    <div class="flex justify-between text-emerald-600 dark:text-emerald-400"><span>รวมรายรับรอบนี้:</span><b>${inc.toLocaleString('th-TH')} ฿</b></div>
    <div class="flex justify-between pt-1 border-t border-slate-200 dark:border-slate-700 font-extrabold"><span>กำไรสุทธิรอบนี้:</span><b class="${net < 0 ? 'text-rose-600' : 'text-emerald-700 dark:text-emerald-300'}">${net.toLocaleString('th-TH')} ฿ (${rai > 0 ? Math.round(net / rai).toLocaleString('th-TH') : 0} ฿/ไร่)</b></div>
  `;
  modal.classList.remove('hidden');
}

function closeEndSeasonModal() {
  document.getElementById('endSeasonModal')?.classList.add('hidden');
}

function confirmEndSeason(e) {
  e.preventDefault();
  const p = getP();
  if (!p) return;
  const label = document.getElementById('endSeasonLabel').value.trim() || suggestSeasonName(p.sowDate);
  const yieldKg = Math.max(0, Number(document.getElementById('endSeasonActualKg').value) || 0);
  const nextVariety = document.getElementById('nextSeasonVariety').value || p.variety;
  const nextSowDate = document.getElementById('nextSeasonSowDate').value || dateISO();

  const rai = totalRai(p);
  const totalExp = (p.trxs || []).filter((x) => x.t === 'exp').reduce((s, x) => s + (Number(x.a) || 0), 0);
  const totalInc = (p.trxs || []).filter((x) => x.t === 'inc').reduce((s, x) => s + (Number(x.a) || 0), 0);
  const netProfit = totalInc - totalExp;

  p.seasonHistory = Array.isArray(p.seasonHistory) ? p.seasonHistory : [];
  p.seasonHistory.push({
    id: Date.now(),
    label,
    variety: p.variety,
    varietyName: RICE_V[p.variety]?.name || p.variety,
    sowDate: p.sowDate,
    endDate: dateISO(),
    rai: Math.round(rai * 100) / 100,
    totalExp,
    totalInc,
    netProfit,
    yieldKg,
    trxCount: (p.trxs || []).length,
    chemCount: (p.cLogs || []).length,
  });

  // Reset seasonal logs while preserving plot coordinates, boundaryPoints, soilType & soilTest
  p.variety = nextVariety;
  p.sowDate = nextSowDate;
  p.tasks = {};
  p.customDates = {};
  p.wLogs = [];
  p.cLogs = [];
  p.lccLogs = [];
  p.scoutLogs = [];
  p.trxs = [];
  p.ndviHistory = [];
  p.photos = {};

  closeEndSeasonModal();
  save(true);
  showMsg(`บันทึกประวัติ “${label}” และเริ่มรอบปลูกใหม่แล้ว`);
}

function deleteSeasonArchive(id) {
  const p = getP();
  if (!p) return;
  openConfirmModal({
    title: 'ลบประวัติฤดูปลูกนี้?',
    message: 'ต้องการลบข้อมูลสรุปฤดูปลูกย้อนหลังรายการนี้ออกจากระบบหรือไม่?',
    confirmText: 'ลบประวัติฤดู',
    danger: true,
    onConfirm: () => {
      p.seasonHistory = (p.seasonHistory || []).filter((s) => Number(s.id) !== Number(id));
      save(true);
      showMsg('ลบประวัติฤดูปลูกแล้ว');
    },
  });
}

function renderSeasonArchive() {
  const p = getP();
  const badge = document.getElementById('seasonCountBadge');
  const chartEl = document.getElementById('seasonComparisonChart');
  const listEl = document.getElementById('seasonHistoryList');
  if (!p || !chartEl || !listEl) return;

  const seasons = Array.isArray(p.seasonHistory) ? p.seasonHistory : [];
  if (badge) badge.textContent = `${seasons.length} ฤดูย้อนหลัง`;

  if (!seasons.length) {
    chartEl.innerHTML = '';
    listEl.innerHTML = `<div class="rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 p-4 text-center text-xs text-slate-500">
      <i class="fa-solid fa-seedling text-emerald-500 text-xl mb-1.5 block"></i>
      ยังไม่มีประวัติฤดูปลูกที่จบแล้ว เมื่อเก็บเกี่ยวและลงบัญชีขายข้าวครบ กดปุ่ม <b>“จบฤดูปลูก & เริ่มรอบใหม่”</b> ด้านบนเพื่อสะสมสถิติเปรียบเทียบข้ามปี
    </div>`;
    return;
  }

  const curRai = totalRai(p);
  const curExp = (p.trxs || []).filter((x) => x.t === 'exp').reduce((s, x) => s + (Number(x.a) || 0), 0);
  const curInc = (p.trxs || []).filter((x) => x.t === 'inc').reduce((s, x) => s + (Number(x.a) || 0), 0);
  const curYield = inferHarvestedKgFromTrxs(p.trxs);

  const compareRows = seasons.slice(-5).map((s) => ({
    label: s.label,
    inc: Number(s.totalInc) || 0,
    exp: Number(s.totalExp) || 0,
    net: Number(s.netProfit) || 0,
    rai: Number(s.rai) || curRai || 1,
    yieldKg: Number(s.yieldKg) || 0,
    current: false,
  }));

  if (curExp > 0 || curInc > 0) {
    compareRows.push({
      label: suggestSeasonName(p.sowDate) + ' (กำลังปลูก)',
      inc: curInc,
      exp: curExp,
      net: curInc - curExp,
      rai: curRai || 1,
      yieldKg: curYield,
      current: true,
    });
  }

  const maxVal = Math.max(1, ...compareRows.map((r) => Math.max(r.inc, r.exp)));
  chartEl.innerHTML = `<div class="rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 p-3.5 space-y-3">
    <div class="flex items-center justify-between text-[10px] font-bold text-slate-500">
      <span>กราฟเปรียบเทียบ รายรับ vs ต้นทุน</span>
      <div class="flex gap-3">
        <span><i class="fa-solid fa-circle text-emerald-500 mr-1"></i>รายรับ</span>
        <span><i class="fa-solid fa-circle text-rose-500 mr-1"></i>ต้นทุน</span>
      </div>
    </div>
    ${compareRows.map((r) => {
      const incPct = Math.min(100, Math.round((r.inc / maxVal) * 100));
      const expPct = Math.min(100, Math.round((r.exp / maxVal) * 100));
      const profitRai = r.rai > 0 ? Math.round(r.net / r.rai) : 0;
      const yieldRai = r.rai > 0 && r.yieldKg > 0 ? Math.round(r.yieldKg / r.rai) : null;
      return `<div class="space-y-1">
        <div class="flex justify-between items-baseline text-[11px]">
          <span class="font-extrabold ${r.current ? 'text-emerald-700 dark:text-emerald-300' : ''}">${escapeHTML(r.label)}</span>
          <span class="font-black ${r.net < 0 ? 'text-rose-600' : 'text-emerald-600 dark:text-emerald-400'}">${r.net >= 0 ? '+' : ''}${r.net.toLocaleString('th-TH')} ฿ <span class="text-[9px] font-normal text-slate-400">(${profitRai.toLocaleString('th-TH')} ฿/ไร่${yieldRai ? ` · ${yieldRai} กก./ไร่` : ''})</span></span>
        </div>
        <div class="space-y-1">
          <div class="h-2 rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden"><div class="h-full rounded-full bg-emerald-500" style="width:${incPct}%"></div></div>
          <div class="h-2 rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden"><div class="h-full rounded-full bg-rose-500" style="width:${expPct}%"></div></div>
        </div>
      </div>`;
    }).join('')}
  </div>`;

  listEl.innerHTML = seasons.slice().reverse().map((s) => {
    const rai = Number(s.rai) || 1;
    const profitPerRai = Math.round((Number(s.netProfit) || 0) / rai);
    const yieldPerRai = s.yieldKg > 0 ? Math.round(s.yieldKg / rai) : null;
    return `<div class="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 p-3.5 text-xs">
      <div class="flex justify-between items-start gap-2">
        <div>
          <div class="font-extrabold text-sm flex items-center gap-2">
            <span>${escapeHTML(s.label)}</span>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">${escapeHTML(s.varietyName || s.variety)}</span>
          </div>
          <div class="text-[10px] text-slate-400 mt-0.5">ปลูก ${escapeHTML(s.sowDate)} ถึง ${escapeHTML(s.endDate)} · พื้นที่ ${fmtNum(s.rai, 2)} ไร่</div>
        </div>
        <button type="button" onclick="deleteSeasonArchive(${Number(s.id)})" title="ลบประวัติฤดูนี้" class="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 flex items-center justify-center transition"><i class="fa-solid fa-trash-can text-[11px]"></i></button>
      </div>
      <div class="grid grid-cols-3 gap-2 mt-2.5 text-center">
        <div class="metric-card !p-2"><div class="text-[9px] text-slate-500">ต้นทุนรวม</div><div class="font-extrabold text-rose-600 dark:text-rose-400 mt-0.5">${Number(s.totalExp || 0).toLocaleString('th-TH')} ฿</div></div>
        <div class="metric-card !p-2"><div class="text-[9px] text-slate-500">รายรับรวม</div><div class="font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">${Number(s.totalInc || 0).toLocaleString('th-TH')} ฿</div></div>
        <div class="metric-card !p-2"><div class="text-[9px] text-slate-500">กำไรสุทธิ</div><div class="font-black ${Number(s.netProfit) < 0 ? 'text-rose-600' : 'text-amber-600 dark:text-amber-300'} mt-0.5">${Number(s.netProfit || 0).toLocaleString('th-TH')} ฿</div></div>
      </div>
      <div class="flex flex-wrap justify-between gap-2 mt-2 text-[10px] text-slate-500 dark:text-slate-400">
        <span>กำไรเฉลี่ย: <b>${profitPerRai.toLocaleString('th-TH')} ฿/ไร่</b></span>
        <span>ผลผลิต: <b>${s.yieldKg > 0 ? `${Number(s.yieldKg).toLocaleString('th-TH')} กก. (~${yieldPerRai} กก./ไร่)` : 'ไม่ได้ระบุน้ำหนัก'}</b></span>
      </div>
    </div>`;
  }).join('');
}

// ============================================================================
// NDVI Time-Series Growth Curve Chart
// ============================================================================
function recordPlotNdviPoint(plot, dateStr, ndviVal) {
  if (!plot || !dateStr || !isValidCoord(ndviVal)) return;
  const val = Math.round(Number(ndviVal) * 1000) / 1000;
  if (val < -0.2 || val > 1.0) return;
  const map = new Map((plot.ndviHistory || []).map((pt) => [pt.date, Number(pt.ndvi)]));
  map.set(String(dateStr).slice(0, 10), val);
  plot.ndviHistory = Array.from(map.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-60)
    .map(([date, ndvi]) => ({ date, ndvi }));
  persistWithoutFullRender(false);
  renderNdviSeriesChart();
}

function expectedRiceNdviAtDay(day, totalDays = 120) {
  const d = Math.max(0, day);
  const p1 = totalDays * 0.16; // ~Day 19: seedling
  const p2 = totalDays * 0.45; // ~Day 54: late tillering
  const p3 = totalDays * 0.68; // ~Day 82: heading peak
  if (d <= p1) return 0.16 + (0.34 - 0.16) * (d / Math.max(1, p1));
  if (d <= p2) return 0.34 + (0.72 - 0.34) * ((d - p1) / Math.max(1, p2 - p1));
  if (d <= p3) return 0.72 + (0.77 - 0.72) * ((d - p2) / Math.max(1, p3 - p2));
  if (d <= totalDays) return 0.77 - (0.77 - 0.38) * ((d - p3) / Math.max(1, totalDays - p3));
  return 0.35;
}

async function fetchNdviTimeSeries() {
  if (ndviSeriesBusy) return;
  const p = getP();
  const adv = document.getElementById('ndviSeriesAdvice');
  const btn = document.getElementById('ndviSeriesFetchBtn');
  if (!p) return;

  const hasBoundary = Array.isArray(p.boundaryPoints) && p.boundaryPoints.length >= 3;
  const pinned = isPlotPinned(p);
  if (!hasBoundary && !pinned) {
    showMsg('กรุณาปักหมุดหรือตีขอบแปลงก่อนดึงกราฟ NDVI');
    return;
  }
  if (!satelliteSurfaceConfig.endpoint) {
    showMsg('ยังไม่ได้ตั้งค่า satelliteSurfaceConfig.endpoint');
    return;
  }

  const todayStr = dateISO();
  const todayMs = Date.parse(todayStr + 'T00:00:00Z');
  const sowMs = p.sowDate ? Date.parse(p.sowDate + 'T00:00:00Z') : (todayMs - 60 * 86400000);
  const minStartMs = todayMs - 175 * 86400000;
  const effectiveStartMs = Math.min(todayMs - 14 * 86400000, Math.max(minStartMs, Number.isFinite(sowMs) ? sowMs - 5 * 86400000 : todayMs - 60 * 86400000));
  const startDate = new Date(effectiveStartMs).toISOString().slice(0, 10);

  ndviSeriesBusy = true;
  if (btn) btn.disabled = true;
  if (adv) adv.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1.5 text-emerald-600"></i>กำลังดึงข้อมูลชุดภาพ Sentinel-2 ย้อนหลังตั้งแต่วันเริ่มปลูก...';

  try {
    const token = currentUser ? await currentUser.getIdToken() : null;
    if (!token) throw new Error('UNAUTHENTICATED');

    let pts = hasBoundary ? p.boundaryPoints.map((pt) => ({ lat: Number(pt.lat), lng: Number(pt.lng) })) : undefined;
    if (pts && pts.length > 200) {
      const step = pts.length / 200;
      pts = Array.from({ length: 200 }, (_, i) => pts[Math.floor(i * step)]);
    }

    const res = await fetch(satelliteSurfaceConfig.endpoint, {
      method: 'POST',
      cache: 'no-store',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'ndviSeries',
        idToken: token,
        boundaryPoints: pts,
        latitude: pinned ? Number(p.lat) : undefined,
        longitude: pinned ? Number(p.lng) : undefined,
        startDate,
        endDate: todayStr,
      }),
    });

    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();

    if (Array.isArray(data?.series) && data.series.length) {
      const merged = new Map((p.ndviHistory || []).map((pt) => [pt.date, Number(pt.ndvi)]));
      data.series.forEach((pt) => {
        if (pt?.date && isValidCoord(pt?.ndvi)) {
          merged.set(String(pt.date).slice(0, 10), Math.round(Number(pt.ndvi) * 1000) / 1000);
        }
      });
      p.ndviHistory = Array.from(merged.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .slice(-60)
        .map(([date, ndvi]) => ({ date, ndvi }));
      save(true);
      showMsg(`ดึงข้อมูล NDVI ย้อนหลังสำเร็จ ${data.series.length} ช่วงเวลา`);
    } else if (data?.observedAt && isValidCoord(data?.ndvi)) {
      // Graceful fallback when connected to single-point Apps Script endpoint
      recordPlotNdviPoint(p, data.observedAt, Number(data.ndvi));
      showMsg('บันทึกค่า NDVI ล่าสุดเข้ากราฟแล้ว (เชื่อม Vercel API เพื่อดึงหลายวันย้อนหลังอัตโนมัติ)');
    } else if (data?.error) {
      throw new Error(data.error);
    }
  } catch (err) {
    console.warn('NDVI series fetch failed:', err);
    // Fallback: ensure latest surface data point is recorded if available
    if (satelliteSurfaceData?.observedAt && isValidCoord(satelliteSurfaceData?.ndvi)) {
      recordPlotNdviPoint(p, satelliteSurfaceData.observedAt, Number(satelliteSurfaceData.ndvi));
      showMsg('ใช้ค่า NDVI ล่าสุดที่มีอยู่ (Backend ปัจจุบันยังไม่เปิดโหมด ndviSeries หลายวัน)');
    } else {
      const m = String(err?.message || '');
      if (adv) adv.textContent = NDVI_ERRORS[m] || 'ดึงข้อมูลชุดเวลาย้อนหลังไม่สำเร็จ (ตรวจสอบว่า Deploy ไฟล์ api/satellite-surface.js เวอร์ชันล่าสุดแล้ว)';
    }
  } finally {
    ndviSeriesBusy = false;
    if (btn) btn.disabled = false;
    renderNdviSeriesChart();
  }
}

function clearNdviSeriesHistory() {
  const p = getP();
  if (!p || !Array.isArray(p.ndviHistory) || !p.ndviHistory.length) {
    return showMsg('ยังไม่มีข้อมูลกราฟที่บันทึกไว้');
  }
  openConfirmModal({
    title: 'ล้างข้อมูลกราฟ NDVI?',
    message: 'ต้องการล้างจุดข้อมูล NDVI ย้อนหลังที่บันทึกไว้ของแปลงนี้หรือไม่?',
    confirmText: 'ล้างข้อมูลกราฟ',
    danger: true,
    onConfirm: () => {
      p.ndviHistory = [];
      save(true);
      showMsg('ล้างข้อมูลกราฟ NDVI แล้ว');
    },
  });
}

function renderNdviSeriesChart() {
  const p = getP();
  const box = document.getElementById('ndviSeriesChartBox');
  const badge = document.getElementById('ndviSeriesBadge');
  const adv = document.getElementById('ndviSeriesAdvice');
  if (!p || !box) return;

  const vDays = (RICE_V[p.variety] && RICE_V[p.variety].days) || 120;
  const maxDay = Math.max(100, vDays);
  const sowMs = Date.parse((p.sowDate || dateISO()) + 'T00:00:00Z');
  const todayMs = Date.parse(dateISO() + 'T00:00:00Z');
  const currentAge = Math.round((todayMs - sowMs) / 86400000);

  // Filter points relevant to current crop window (-10 to maxDay + 20)
  const rawPts = Array.isArray(p.ndviHistory) ? p.ndviHistory : [];
  const plotted = rawPts
    .map((pt) => {
      const ms = Date.parse(pt.date + 'T00:00:00Z');
      const day = Math.round((ms - sowMs) / 86400000);
      return { date: pt.date, ndvi: Number(pt.ndvi), day };
    })
    .filter((pt) => Number.isFinite(pt.day) && Number.isFinite(pt.ndvi) && pt.day >= -15 && pt.day <= maxDay + 25)
    .sort((a, b) => a.day - b.day);

  const W = 350, H = 168, padL = 30, padR = 12, padT = 14, padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const xMin = 0, xMax = maxDay;
  const xOf = (day) => padL + (Math.min(xMax, Math.max(xMin, day)) / xMax) * plotW;
  const yOf = (val) => padT + (1 - Math.min(1, Math.max(0, val))) * plotH;

  // Build expected curve path
  const expSteps = 24;
  const expPath = Array.from({ length: expSteps + 1 }, (_, i) => {
    const d = (i / expSteps) * xMax;
    return `${i === 0 ? 'M' : 'L'}${xOf(d).toFixed(1)},${yOf(expectedRiceNdviAtDay(d, vDays)).toFixed(1)}`;
  }).join(' ');

  const yTicks = [0.2, 0.4, 0.6, 0.8];
  const xTicks = [0, 30, 60, 90, vDays].filter((v, idx, arr) => arr.indexOf(v) === idx && v <= xMax);

  const actualLine = plotted.map((pt, i) => `${i === 0 ? 'M' : 'L'}${xOf(pt.day).toFixed(1)},${yOf(pt.ndvi).toFixed(1)}`).join(' ');
  const todayLine = currentAge >= 0 && currentAge <= xMax
    ? `<line x1="${xOf(currentAge).toFixed(1)}" y1="${padT}" x2="${xOf(currentAge).toFixed(1)}" y2="${padT + plotH}" stroke="#f59e0b" stroke-width="1.2" stroke-dasharray="3 2"/><text x="${xOf(currentAge).toFixed(1)}" y="${padT - 3}" text-anchor="middle" fill="#d97706" font-size="8" font-weight="700">วันนี้ (${currentAge} วัน)</text>`
    : '';

  box.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" class="ndvi-chart-svg" role="img" aria-label="กราฟแนวโน้ม NDVI ตามอายุข้าว">
      ${yTicks.map((yv) => `<line x1="${padL}" y1="${yOf(yv).toFixed(1)}" x2="${W - padR}" y2="${yOf(yv).toFixed(1)}" class="ndvi-grid-line"/><text x="${padL - 5}" y="${(yOf(yv) + 3).toFixed(1)}" text-anchor="end" class="ndvi-axis-text">${yv.toFixed(1)}</text>`).join('')}
      <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#94a3b8" stroke-width="1"/>
      ${xTicks.map((xd) => `<text x="${xOf(xd).toFixed(1)}" y="${H - 7}" text-anchor="middle" class="ndvi-axis-text">${xd} วัน</text>`).join('')}
      ${todayLine}
      <path d="${expPath}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 4"/>
      ${plotted.length > 1 ? `<path d="${actualLine}" fill="none" stroke="#10b981" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
      ${plotted.map((pt) => `<circle cx="${xOf(pt.day).toFixed(1)}" cy="${yOf(pt.ndvi).toFixed(1)}" r="4.2" fill="#059669" stroke="#ffffff" stroke-width="1.5"><title>วันที่ ${escapeHTML(pt.date)} (อายุ ${pt.day} วัน): NDVI ${pt.ndvi.toFixed(2)}</title></circle>`).join('')}
    </svg>
    <div class="flex flex-wrap items-center justify-between gap-2 mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-500">
      <div class="flex items-center gap-3">
        <span><span class="inline-block w-3 h-0.5 bg-emerald-500 align-middle mr-1"></span>NDVI จริง (${plotted.length} จุด)</span>
        <span><span class="inline-block w-3 border-t-2 border-dashed border-slate-400 align-middle mr-1"></span>เกณฑ์มาตรฐานพันธุ์ (${vDays} วัน)</span>
      </div>
    </div>
  `;

  if (!plotted.length) {
    if (badge) { badge.textContent = 'ยังไม่มีจุดข้อมูล'; badge.className = 'text-[10px] font-bold rounded-full px-2.5 py-0.5 bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'; }
    if (adv && !ndviSeriesBusy) {
      adv.textContent = 'กดปุ่ม “ดึงกราฟ NDVI ย้อนหลัง” ด้านบน (หรือกดวิเคราะห์แผนที่ NDVI) เพื่อพล็อตค่าสุขภาพข้าวจริงเทียบกับเส้นมาตรฐาน';
    }
    return;
  }

  const latest = plotted[plotted.length - 1];
  const expected = expectedRiceNdviAtDay(Math.max(0, latest.day), vDays);
  const diff = latest.ndvi - expected;
  const prev = plotted.length >= 2 ? plotted[plotted.length - 2] : null;
  const sharpDrop = prev && latest.day < vDays * 0.72 && (latest.ndvi - prev.ndvi) <= -0.12;

  if (sharpDrop || diff < -0.14) {
    if (badge) { badge.textContent = 'ต่ำกว่าเกณฑ์ · ควรตรวจแปลง'; badge.className = 'text-[10px] font-bold rounded-full px-2.5 py-0.5 bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200'; }
    if (adv) adv.innerHTML = `ล่าสุดวันที่ <b>${escapeHTML(latest.date)}</b> (อายุ ${latest.day} วัน) ค่า NDVI = <b>${latest.ndvi.toFixed(2)}</b> (เกณฑ์อายุนี้ ~${expected.toFixed(2)}) ${sharpDrop ? '<b>กราฟตกลงผิดปกติจากรอบก่อน</b>' : '<b>ต่ำกว่าเกณฑ์มาตรฐาน</b>'} แนะนำเดินตรวจระดับน้ำ อาการขาดธาตุอาหาร หรือโรค/แมลงในแปลง`;
  } else if (diff > 0.12 && latest.day < vDays * 0.65) {
    if (badge) { badge.textContent = 'เขียวหนาแน่นกว่าเกณฑ์'; badge.className = 'text-[10px] font-bold rounded-full px-2.5 py-0.5 bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200'; }
    if (adv) adv.innerHTML = `ล่าสุดวันที่ <b>${escapeHTML(latest.date)}</b> (อายุ ${latest.day} วัน) ค่า NDVI = <b>${latest.ndvi.toFixed(2)}</b> สูงกว่าเกณฑ์เฉลี่ย (~${expected.toFixed(2)}) ต้นข้าวเขียวหนาแน่นดี ระวังอย่าใส่ยูเรียมากเกินไป (ตรวจด้วยแผ่นเทียบสีใบ LCC ก่อนใส่ปุ๋ย)`;
  } else {
    if (badge) { badge.textContent = 'เติบโตตามเกณฑ์'; badge.className = 'text-[10px] font-bold rounded-full px-2.5 py-0.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'; }
    if (adv) adv.innerHTML = `ล่าสุดวันที่ <b>${escapeHTML(latest.date)}</b> (อายุ ${latest.day} วัน) ค่า NDVI = <b>${latest.ndvi.toFixed(2)}</b> สอดคล้องกับเส้นมาตรฐานของข้าวอายุนี้ (~${expected.toFixed(2)})`;
  }
}

// ============================================================================
// Mobile Calendar (.ics) Export & Browser Notification Reminders
// ============================================================================
const NOTIF_PREF_KEY = 'smartFarm_notifications_enabled';

function icsEscape(text) {
  return String(text || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function icsDateCompact(dateStr) {
  return String(dateStr || '').replace(/-/g, '');
}

function exportScheduleICS() {
  const p = getP();
  if (!p) return showMsg('กรุณาเลือกแปลงนาก่อนส่งออกปฏิทิน');

  const stages = buildPlotStages(p);
  const vName = RICE_V[p.variety]?.name || p.variety;
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const events = [];

  stages.forEach((s) => {
    s.tasks.forEach((t) => {
      if (p.tasks && p.tasks[t.i]) return; // skip already completed tasks
      let d = addD(p.sowDate, t.d);
      if (!p.autoMode && p.customDates && p.customDates[t.i]) {
        d = new Date(p.customDates[t.i] + 'T12:00:00');
      }
      const startISO = dateISO(d);
      const endISO = dateISO(addD(startISO, 1));
      const cleanTitle = t.t.replace(/<[^>]*>/g, '').trim();
      events.push([
        'BEGIN:VEVENT',
        `UID:smartfarm-${p.id}-${t.i}-${startISO}@smartricefarm.local`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART;VALUE=DATE:${icsDateCompact(startISO)}`,
        `DTEND;VALUE=DATE:${icsDateCompact(endISO)}`,
        `SUMMARY:${icsEscape(`[${p.name}] ${cleanTitle}`)}`,
        `DESCRIPTION:${icsEscape(`แปลง: ${p.name} (${vName})\nระยะ: ${s.title}\n${t.info || ''}`)}`,
        'BEGIN:VALARM',
        'TRIGGER:PT7H',
        'ACTION:DISPLAY',
        `DESCRIPTION:${icsEscape(`เตือนงานแปลงนา ${p.name}: ${cleanTitle}`)}`,
        'END:VALARM',
        'END:VEVENT',
      ].join('\r\n'));
    });
  });

  // Include active Pre-Harvest Interval (PHI) safe dates from chemical spray logs
  (p.cLogs || []).forEach((c) => {
    const phiDays = Number(c.p) || 0;
    if (phiDays <= 0 || !c.d) return;
    const safeDate = addD(c.d, phiDays);
    const safeISO = dateISO(safeDate);
    const nextISO = dateISO(addD(safeISO, 1));
    events.push([
      'BEGIN:VEVENT',
      `UID:smartfarm-phi-${p.id}-${c.id}@smartricefarm.local`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART;VALUE=DATE:${icsDateCompact(safeISO)}`,
      `DTEND;VALUE=DATE:${icsDateCompact(nextISO)}`,
      `SUMMARY:${icsEscape(`[${p.name}] ครบระยะปลอดภัยเก็บเกี่ยว (PHI): ${c.n}`)}`,
      `DESCRIPTION:${icsEscape(`พ่น ${c.n} (${c.t}) เมื่อวันที่ ${c.d} ระยะหยุดก่อนเก็บเกี่ยว ${phiDays} วัน`)}`,
      'BEGIN:VALARM',
      'TRIGGER:PT7H',
      'ACTION:DISPLAY',
      `DESCRIPTION:${icsEscape(`ครบกำหนดระยะปลอดภัยยา ${c.n} ในแปลง ${p.name}`)}`,
      'END:VALARM',
      'END:VEVENT',
    ].join('\r\n'));
  });

  if (!events.length) {
    return showMsg('งานในเช็คลิสต์เสร็จครบหมดแล้ว ไม่มีกำหนดการที่ต้องส่งออก');
  }

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Smart Rice Farm//Schedule TH//TH',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsEscape(`แผนทำนา - ${p.name}`)}`,
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  const safePlotSlug = String(p.name || 'plot').replace(/[^\u0E00-\u0E7Fa-zA-Z0-9_-]+/g, '-');
  a.download = `smart-farm-${safePlotSlug}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  showMsg(`ส่งออกปฏิทิน ${events.length} กำหนดการแล้ว เปิดไฟล์เพื่อเพิ่มเข้าปฏิทินมือถือได้เลย`);
}

function isNotifEnabled() {
  try {
    return localStorage.getItem(NOTIF_PREF_KEY) === '1' && 'Notification' in window && Notification.permission === 'granted';
  } catch {
    return false;
  }
}

function updateNotificationStatusUI() {
  const icon = document.getElementById('notifStatusIcon');
  const txt = document.getElementById('notifToggleText');
  const btn = document.getElementById('notifToggleBtn');
  const setBox = document.getElementById('settingsNotifStatus');
  const supported = 'Notification' in window;
  const enabled = isNotifEnabled();

  if (icon && txt && btn) {
    if (enabled) {
      icon.className = 'fa-solid fa-bell text-amber-500';
      txt.textContent = 'เปิดเตือนแล้ว';
      btn.classList.add('!border-amber-300', '!bg-amber-50/70', 'dark:!bg-amber-950/30');
    } else {
      icon.className = 'fa-solid fa-bell-slash text-slate-400';
      txt.textContent = 'เปิดแจ้งเตือนงาน';
      btn.classList.remove('!border-amber-300', '!bg-amber-50/70', 'dark:!bg-amber-950/30');
    }
  }
  if (setBox) {
    if (!supported) {
      setBox.textContent = 'สถานะการแจ้งเตือน: เบราว์เซอร์นี้ไม่รองรับ Web Notification (แนะนำใช้ปุ่มส่งออกไฟล์ปฏิทิน .ics แทน)';
    } else if (Notification.permission === 'denied') {
      setBox.textContent = 'สถานะการแจ้งเตือน: ถูกบล็อกในตั้งค่าเบราว์เซอร์ (สามารถกดส่งออกไฟล์ปฏิทิน .ics เข้ามือถือได้ทันที)';
    } else {
      setBox.textContent = enabled
        ? 'สถานะการแจ้งเตือน: เปิดใช้งานแล้ว (แจ้งเตือนงานถึงกำหนด ระยะปลอดภัยยา และอากาศวิกฤต)'
        : 'สถานะการแจ้งเตือน: ปิดอยู่ — กด “สลับเปิด/ปิดแจ้งเตือน” เพื่อรับการแจ้งเตือน';
    }
  }
}

async function toggleFarmNotifications() {
  if (!('Notification' in window)) {
    return showMsg('เบราว์เซอร์นี้ไม่รองรับการแจ้งเตือน แนะนำใช้ปุ่ม “เพิ่มเข้าปฏิทิน (.ics)” แทนครับ');
  }
  if (isNotifEnabled()) {
    try { localStorage.setItem(NOTIF_PREF_KEY, '0'); } catch { /* ignore */ }
    updateNotificationStatusUI();
    return showMsg('ปิดการแจ้งเตือนผ่านเบราว์เซอร์แล้ว');
  }
  let perm = Notification.permission;
  if (perm === 'default') {
    perm = await Notification.requestPermission();
  }
  if (perm !== 'granted') {
    updateNotificationStatusUI();
    return showMsg('ไม่ได้รับสิทธิ์แจ้งเตือนจากเบราว์เซอร์ (ใช้ไฟล์ปฏิทิน .ics แทนได้ครับ)');
  }
  try { localStorage.setItem(NOTIF_PREF_KEY, '1'); } catch { /* ignore */ }
  updateNotificationStatusUI();
  showMsg('เปิดแจ้งเตือนงานแปลงนาเรียบร้อยแล้ว');
  testFarmNotification(true);
}

function sendBrowserNotification(title, body) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return false;
  try {
    new Notification(title, { body, icon: 'icon.svg' });
    return true;
  } catch {
    return false;
  }
}

function testFarmNotification(silentToast = false) {
  const p = getP();
  if (!('Notification' in window)) {
    return showMsg('อุปกรณ์นี้ไม่รองรับ Web Notification กรุณาใช้ปุ่มส่งออกปฏิทิน .ics');
  }
  if (Notification.permission !== 'granted') {
    return toggleFarmNotifications();
  }
  const ok = sendBrowserNotification(
    `Smart Rice Farm · ${p ? p.name : 'แจ้งเตือนแปลงนา'}`,
    'ระบบแจ้งเตือนพร้อมใช้งาน! ระบบจะเตือนเมื่อถึงกำหนดใส่ปุ๋ย ระบายน้ำ หรือมีสภาพอากาศเฝ้าระวัง'
  );
  if (ok && !silentToast) showMsg('ส่งการแจ้งเตือนทดสอบแล้ว');
}

function checkAndFireDailyNotifications(nextTask) {
  if (!isNotifEnabled()) return;
  const p = getP();
  if (!p) return;
  const today = dateISO();
  const stampKey = `smartFarm_notif_sent_${p.id}`;
  try {
    if (localStorage.getItem(stampKey) === today) return;
  } catch { /* ignore */ }

  const alerts = [];
  if (nextTask && (nextTask.today || nextTask.late)) {
    alerts.push(`${nextTask.late ? 'เลยกำหนดงาน' : 'งานวันนี้'}: ${nextTask.title}`);
  }
  const daily = weatherData?.daily;
  if (daily?.precipitation_sum?.length) {
    const rainToday = Number(daily.precipitation_sum[0]) || 0;
    const tmaxToday = Number(daily.temperature_2m_max?.[0]) || 0;
    if (rainToday >= 25) alerts.push(`เฝ้าระวังฝนตกหนักวันนี้ (~${fmtNum(rainToday, 1)} มม.) ตรวจคันนาและทางระบายน้ำ`);
    else if (tmaxToday >= 38) alerts.push(`อากาศร้อนจัดวันนี้ (~${fmtNum(tmaxToday)}°C) ตรวจระดับน้ำในแปลง`);
  }

  if (alerts.length) {
    if (sendBrowserNotification(`เตือนแปลงนา: ${p.name}`, alerts.join(' · '))) {
      try { localStorage.setItem(stampKey, today); } catch { /* ignore */ }
    }
  }
}

// ============================================================================
// Master Render & Initialization
// ============================================================================
function renderAll() {
  if (!currentUser) return;
  const hasPlots = Array.isArray(state.plots) && state.plots.length > 0;
  const emptyPanel = document.getElementById('noPlotsState');
  const nav = document.getElementById('bottomNav');

  document.querySelectorAll('.tab-pane').forEach((el) => {
    if (hasPlots) el.classList.remove('hidden');
    else { el.classList.add('hidden'); el.classList.remove('active'); }
  });
  if (emptyPanel) emptyPanel.classList.toggle('hidden', hasPlots);
  if (nav) nav.classList.toggle('hidden', !hasPlots);

  renderPlotSelector();
  renderKnowledge();

  if (!hasPlots) {
    if (mapMarkers) mapMarkers.clearLayers();
    if (mapDrawLayer) mapDrawLayer.clearLayers();
    mapMeasurePoints = [];
    updateMapStatus();
    setCloudStatus(cloudReady ? 'บัญชีนี้ยังไม่มีแปลงนา' : 'คลาวด์ยังไม่พร้อม', cloudReady ? 'neutral' : 'error');
    return;
  }

  if (!document.querySelector('.tab-pane.active')) {
    document.getElementById('tab-dashboard').classList.add('active');
  }
  if (!plotMap) initPlotMap();

  renderDashboard();
  renderLogs();
  renderCostAndGallery();
  renderSettings();
  renderMapMarkers(false);
  refreshWeatherForecast(false);
}

window.addEventListener('resize', () => {
  if (plotMap && document.getElementById('mapContent') && !document.getElementById('mapContent').classList.contains('hidden')) {
    setTimeout(() => plotMap.invalidateSize(), 80);
  }
}, { passive: true });

window.addEventListener('pageshow', () => {
  document.documentElement.style.overflowY = 'auto';
  document.body.style.overflowY = 'auto';
  if (plotMap) setTimeout(() => plotMap.invalidateSize(), 120);
});

// Boot
setMapToolsCollapsed(false);
setAuthMode('login');
setupFirebase();
