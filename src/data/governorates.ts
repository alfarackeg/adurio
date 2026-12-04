/** Egypt's 27 governorates. `value` is stored with orders (Arabic name). */
export const governorates = [
  ["القاهرة", "Cairo"], ["الجيزة", "Giza"], ["الإسكندرية", "Alexandria"], ["القليوبية", "Qalyubia"], ["الشرقية", "Sharqia"],
  ["الدقهلية", "Dakahlia"], ["الغربية", "Gharbia"], ["المنوفية", "Monufia"], ["البحيرة", "Beheira"], ["كفر الشيخ", "Kafr El Sheikh"],
  ["دمياط", "Damietta"], ["بورسعيد", "Port Said"], ["الإسماعيلية", "Ismailia"], ["السويس", "Suez"], ["شمال سيناء", "North Sinai"],
  ["جنوب سيناء", "South Sinai"], ["البحر الأحمر", "Red Sea"], ["الفيوم", "Faiyum"], ["بني سويف", "Beni Suef"], ["المنيا", "Minya"],
  ["أسيوط", "Asyut"], ["سوهاج", "Sohag"], ["قنا", "Qena"], ["الأقصر", "Luxor"], ["أسوان", "Aswan"], ["الوادي الجديد", "New Valley"], ["مطروح", "Matrouh"],
].map(([ar, en]) => ({ value: ar, ar, en }));
