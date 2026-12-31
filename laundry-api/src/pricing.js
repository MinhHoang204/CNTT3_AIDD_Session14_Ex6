// Tính tiền đơn giặt và dòng hóa đơn in ở quầy.
// Viết từ 2024, sửa nhiều lần theo bảng giá dán ở quầy. Chưa có test.
// d = { service, kg, item_count, rush, member }
const { vnd } = require('./utils/money');

const KG_PRICING = {
  wash_dry: { label: 'Giặt sấy', minKg: 3, pricePerKg: 15000, rushPercent: 50 },
  wash_iron: { label: 'Giặt ủi', minKg: 3, pricePerKg: 25000, rushPercent: 50 },
  iron: { label: 'Ủi', minKg: 2, pricePerKg: 12000, rushPercent: 30 },
};

function calculatePrice(d) {
  var total = 0;
  var kg = d.kg;
  if (Object.hasOwn(KG_PRICING, d.service)) {
    const rate = KG_PRICING[d.service];
    if (kg < rate.minKg) kg = rate.minKg;
    kg = Math.ceil(kg * 2) / 2;
    total = kg * rate.pricePerKg;
    if (d.member && kg > 5) total = total - total * 10 / 100;
    if (d.rush) total = total + total * rate.rushPercent / 100;
    total = Math.round(total / 1000) * 1000;
    return total;
  }
  if (d.service === 'dry_clean') {
    var itemCount = d.item_count;
    if (!itemCount) itemCount = 0;
    total = itemCount * 60000;
    if (d.member && itemCount > 5) total = total - total * 10 / 100;
    if (d.rush) total = total + total * 50 / 100;
    total = Math.round(total / 1000) * 1000;
    return total;
  }
  return -1;
}

function invoiceLine(d) {
  var line = '';
  var kg = d.kg;
  if (Object.hasOwn(KG_PRICING, d.service)) {
    const rate = KG_PRICING[d.service];
    if (kg < rate.minKg) kg = rate.minKg;
    kg = Math.ceil(kg * 2) / 2;
    line = rate.label + ' ' + String(kg).replace('.', ',') + ' kg x ' + vnd(rate.pricePerKg);
    if (d.member && kg > 5) line = line + ', thành viên -10%';
    if (d.rush) line = line + ', gấp +' + rate.rushPercent + '%';
    line = line + ' = ' + vnd(calculatePrice(d));
    return line;
  }
  if (d.service === 'dry_clean') {
    var itemCount = d.item_count;
    if (!itemCount) itemCount = 0;
    line = 'Giặt khô ' + itemCount + ' món x ' + vnd(60000);
    if (d.member && itemCount > 5) line = line + ', thành viên -10%';
    if (d.rush) line = line + ', gấp +50%';
    line = line + ' = ' + vnd(calculatePrice(d));
    return line;
  }
  return 'Dịch vụ không rõ: ' + d.service;
}

module.exports = { calculatePrice, invoiceLine };
