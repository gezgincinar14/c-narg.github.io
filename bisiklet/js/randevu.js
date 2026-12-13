// Teker & Zincir Bisiklet - randevu formu
// Boş alan kontrolü ve toplam ücret hesaplama

const form = document.getElementById("randevuFormu");
const sonuc = document.getElementById("sonuc");
const toast = document.getElementById("toast");
let toastZamanlayici;

// Bugünden önceki tarihler seçilemesin
const bugun = new Date();
const yerelBugun = new Date(bugun.getTime() - bugun.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
document.getElementById("tarih").min = yerelBugun;

// Android'deki Toast mesajı gibi kısa uyarı
function toastGoster(mesaj) {
  toast.textContent = mesaj;
  toast.classList.add("goster");
  clearTimeout(toastZamanlayici);
  toastZamanlayici = setTimeout(() => toast.classList.remove("goster"), 2500);
}

function paraYaz(sayi) {
  return sayi.toLocaleString("tr-TR") + " TL";
}

form.addEventListener("submit", function (olay) {
  olay.preventDefault(); // sayfa yenilenmesin

  const adSoyad = document.getElementById("adSoyad").value.trim();
  const telefon = document.getElementById("telefon").value.trim();
  const hizmetKutusu = document.getElementById("hizmet");
  const secilenHizmet = hizmetKutusu.options[hizmetKutusu.selectedIndex];
  const tur = form.querySelector('input[name="tur"]:checked');
  const adet = parseInt(document.getElementById("adet").value, 10);
  const tarih = document.getElementById("tarih").value;
  const saat = document.getElementById("saat").value;

  // Boş alan kontrolü: eksik varsa uyar ve işlemi yapma
  if (adSoyad === "") { toastGoster("Lütfen ad soyad girin."); return; }
  if (telefon === "") { toastGoster("Lütfen telefon numaranızı girin."); return; }
  if (telefon.replace(/\D/g, "").length < 10) { toastGoster("Telefon numarası en az 10 haneli olmalı."); return; }
  if (hizmetKutusu.value === "") { toastGoster("Lütfen bir bakım hizmeti seçin."); return; }
  if (!tur) { toastGoster("Lütfen bisiklet türünü seçin."); return; }
  if (isNaN(adet) || adet < 1) { toastGoster("Bisiklet sayısı en az 1 olmalı."); return; }
  if (tarih === "") { toastGoster("Lütfen randevu tarihi seçin."); return; }
  if (tarih < yerelBugun) { toastGoster("Geçmiş bir tarih seçemezsiniz."); return; }
  if (saat === "") { toastGoster("Lütfen randevu saati seçin."); return; }

  // Toplam = hizmet fiyatı x bisiklet sayısı + seçilen ekstralar
  const hizmetFiyati = Number(secilenHizmet.dataset.fiyat);
  let ekstraToplam = 0;
  const ekstraSatirlari = [];
  form.querySelectorAll('input[name="ekstra"]:checked').forEach(function (kutu) {
    // adresten alma tek seferlik, diğer ekstralar her bisiklet için
    const carpan = kutu.dataset.tek ? 1 : adet;
    const fiyat = Number(kutu.dataset.fiyat) * carpan;
    ekstraToplam += fiyat;
    ekstraSatirlari.push(kutu.value + " x " + carpan + " = " + paraYaz(fiyat));
  });
  const hizmetTutari = hizmetFiyati * adet;
  const toplam = hizmetTutari + ekstraToplam;

  const tarihYazisi = new Date(tarih + "T00:00").toLocaleDateString("tr-TR", {
    day: "numeric", month: "long", year: "numeric", weekday: "long"
  });

  sonuc.innerHTML =
    "<strong>Randevunuz alındı, teşekkürler " + guvenliYaz(adSoyad) + "!</strong>\n" +
    "Telefon: " + guvenliYaz(telefon) + "\n" +
    "Tarih: " + tarihYazisi + ", saat " + saat + "\n" +
    "Bisiklet türü: " + tur.value + "\n" +
    secilenHizmet.value + " x " + adet + " = " + paraYaz(hizmetTutari) + "\n" +
    (ekstraSatirlari.length ? ekstraSatirlari.join("\n") + "\n" : "Ekstra hizmet yok\n") +
    '<span class="toplam">Toplam: ' + paraYaz(toplam) + "</span>";

  toastGoster("Randevu oluşturuldu.");
});

// Temizle butonuna basınca sonucu da sil
form.addEventListener("reset", function () {
  sonuc.innerHTML = "";
});

// Kullanıcının yazdığı metni HTML olarak değil düz yazı olarak göster
function guvenliYaz(metin) {
  const div = document.createElement("div");
  div.textContent = metin;
  return div.innerHTML;
}
