//Global Değişkenler
let kelimeler = [];
let orijinalKelimeler = [];
let kUzunluk = 0;
let toplamUzunluk = 0;
let hataVarMi = false;
let animasyonCalisiyor = false;

let adimCozucu = null;

// Kodun butona basılana kadar durmasını sağlar
function adimiBekle() {
    document.getElementById('nextStepBtn').classList.remove('hidden');
    return new Promise(function(cevap) {
        adimCozucu = cevap;
    });
}

// Butona tıklandığında kodu serbest bırakır
function sonrakiAdim() {
    if (adimCozucu != null) {
        document.getElementById('nextStepBtn').classList.add('hidden');
        adimCozucu();
        adimCozucu = null;
    }
}

// Animasyonları bekleme fonksiyonu
function bekle(saniye) {
    return new Promise(function(cevap) {
        setTimeout(cevap, saniye);
    });
}

// Sayı 1, 2, 4, 8, 16... gibi ikinin kuvveti mi kontrolü
function ikininKuvvetiMi(sayi) {
    if (sayi == 1 || sayi == 2 || sayi == 4 || sayi == 8 || sayi == 16 || sayi == 32 || sayi == 64) {
        return true;
    } else {
        return false;
    }
}

// Sadece 0 ve 1 girilmesini sağlar
function sadeceSifirBir(kutu) {
    kutu.value = kutu.value.replace(/[^01]/g, '');
    document.getElementById('uyariMetni').classList.add('hidden');
}

// Seçilen bit uzunluğuna göre kutu sınırını değiştirir
function uzunlukGuncelle() {
    let secici = document.getElementById('bitLength');
    let kutu = document.getElementById('binaryInput');
    kutu.maxLength = secici.value;
    kutu.value = "";
}

function turuncuParlat(index) {
    let tabloKutusu = document.getElementById("bit-" + index);
    let solKutu = document.getElementById("left-bit-" + index);
    let hesapAdimi = document.getElementById("calc-step-" + index);
    
    if (tabloKutusu != null) {
        tabloKutusu.classList.add('highlight-orange');
    }
    if (solKutu != null) {
        solKutu.classList.add('highlight-orange');
    }
    if (hesapAdimi != null) {
        hesapAdimi.classList.add('highlight-orange');
    }
    
    setTimeout(function() {
        if (tabloKutusu != null) {
            tabloKutusu.classList.remove('highlight-orange');
        }
        if (solKutu != null) {
            solKutu.classList.remove('highlight-orange');
        }
        if (hesapAdimi != null) {
            hesapAdimi.classList.remove('highlight-orange');
        }
    }, 500);
}

// Sayıyı ikilik sisteme çevirip başına 0 ekler
function ikiliSistemeCevir(sayi, uzunluk) {
    let sonuc = sayi.toString(2);
    while (sonuc.length < uzunluk) {
        sonuc = "0" + sonuc;
    }
    return sonuc;
}

// Sol panel için belleği yazdırır
function bellegiHTMLYap() {
    let html = "";
    for (let i = toplamUzunluk; i >= 1; i = i - 1) {
        let deger = "";
        if (kelimeler[i].deger == '?') {
            deger = '_';
        } else {
            deger = kelimeler[i].deger;
        }

        let sinifAdi = "";
        if (kelimeler[i].tip == 'check') {
            sinifAdi = 'tag-check';
        } else {
            sinifAdi = 'tag-data';
        }

        html = html + "<span id='left-bit-" + i + "' class='bit-tag " + sinifAdi + "'>" + deger + "</span>";
    }
    return html;
}

// Hata kısmında yan yana yazdırmak için
function yanyanaYazHTML(seciliIndex, renk) {
    if (seciliIndex == undefined) seciliIndex = -1;
    if (renk == undefined) renk = '';

    let html = "<div style='font-family: monospace; font-size: 1.2rem; letter-spacing: 2px;'>";
    for (let i = toplamUzunluk; i >= 1; i = i - 1) {
        let deger = kelimeler[i].deger;
        if (i == seciliIndex) {
            html = html + "<span style='color: " + renk + "; font-weight: bold;'>" + deger + "</span>";
        } else {
            html = html + "<span>" + deger + "</span>";
        }
    }
    html = html + "</div>";
    return html;
}

function kontrolBitleriniHTMLYap(xorMetni) {
    let html = "";
    for (let i = toplamUzunluk; i >= 1; i = i - 1) {
        if (kelimeler[i].tip == 'check') {
            let deger = "";
            if (kelimeler[i].deger == '?') {
                deger = '_';
            } else {
                deger = kelimeler[i].deger;
            }
            html = html + "<span class='bit-tag tag-check'>" + kelimeler[i].etiket + ":" + deger + "</span>";
        }
    }
    
    if (xorMetni != null) {
        html = html + "<br><span class='xor-highlight'>↳" + xorMetni + "</span>";
    }
    return html;
}

function panelleriTemizle() {
    document.getElementById('leftAllData').innerHTML = '-';
    document.getElementById('leftHammingCode').innerHTML = '-';
    document.getElementById('rightErrorData').innerHTML = '-';
    document.getElementById('rightSyndrome').innerText = '-';
    document.getElementById('rightFixedData').innerHTML = '-';
    document.getElementById('rightStatus').innerText = '-';
    document.getElementById('calcSteps').innerHTML = '';
}

async function hesaplamayiBaslat() {
    if (animasyonCalisiyor == true) {
        return;
    }

    let uzunlukSecimi = document.getElementById('bitLength').value;
    let mUzunluk = parseInt(uzunlukSecimi);
    let girilenYazi = document.getElementById('binaryInput').value;
    
    let yaziDogruMu = /^[01]+$/.test(girilenYazi);
    if (girilenYazi.length != mUzunluk || yaziDogruMu == false) {
        let uyariKutusu = document.getElementById('uyariMetni');
        uyariKutusu.innerText = "Lütfen " + mUzunluk + " bit uzunluğunda bir veri giriniz!";
        uyariKutusu.classList.remove('hidden');
        return;
    }

    document.getElementById('uyariMetni').classList.add('hidden');

    animasyonCalisiyor = true;
    document.getElementById('startBtn').disabled = true;
    hataVarMi = false;
    document.getElementById('randomErrorBtn').classList.add('hidden');

    document.getElementById('memorySection').classList.remove('hidden');
    document.getElementById('dashboardSection').classList.add('hidden');
    document.getElementById('memorySubtitle').innerText = "Veriler yerleştiriliyor...";
    panelleriTemizle();
    
    let tablo = document.getElementById('memoryGrid');
    tablo.innerHTML = '';

    kUzunluk = 0;
    while (Math.pow(2, kUzunluk) - 1 < mUzunluk + kUzunluk) {
        kUzunluk = kUzunluk + 1;
    }
    toplamUzunluk = mUzunluk + kUzunluk;

    kelimeler = new Array(toplamUzunluk + 1).fill(0);
    
    let veriSayaci = 1;
    let kontrolSayaci = 1;
    let yaziIndeksi = girilenYazi.length - 1;

    // Bitleri yerleştirme döngüsü
    for (let i = 1; i <= toplamUzunluk; i = i + 1) {
        if (ikininKuvvetiMi(i) == true) {
            kelimeler[i] = { 
                tip: 'check', 
                deger: '?', 
                etiket: 'C' + kontrolSayaci, 
                ikilik: ikiliSistemeCevir(i, kUzunluk) 
            };
            kontrolSayaci = kontrolSayaci + 1;
        } else {
            kelimeler[i] = { 
                tip: 'data', 
                deger: parseInt(girilenYazi[yaziIndeksi]), 
                etiket: 'D' + veriSayaci, 
                ikilik: ikiliSistemeCevir(i, kUzunluk) 
            };
            veriSayaci = veriSayaci + 1;
            yaziIndeksi = yaziIndeksi - 1;
        }
    }

    // Ekrana kutuları çizdirme
    for (let i = 1; i <= toplamUzunluk; i = i + 1) {
        let kutu = document.createElement('div');
        kutu.id = "bit-" + i;
        
        let sinifAdi = "";
        if (kelimeler[i].tip == 'check') {
            sinifAdi = "check-bit";
        } else {
            sinifAdi = "data-bit";
        }
        
        kutu.className = "bit-box fade-in " + sinifAdi;
        
        kutu.innerHTML = "<span class='bit-label'>" + kelimeler[i].etiket + "</span>" +
                         "<span class='bit-value' id='val-" + i + "'>" + kelimeler[i].deger + "</span>" +
                         "<span class='bit-binary'>" + kelimeler[i].ikilik + "</span>";
        
        kutu.onclick = function() {
            hataOlusturVeyaSil(i);
        };
        
        tablo.appendChild(kutu);
        await bekle(300);
    }

    document.getElementById('leftAllData').innerHTML = bellegiHTMLYap();
    document.getElementById('leftHammingCode').innerHTML = kontrolBitleriniHTMLYap(null);

    document.getElementById('dashboardSection').classList.remove('hidden');
    await adimiBekle();
    document.getElementById('memorySubtitle').innerText = "Check (Kontrol) bitleri hesaplanıyor...";

    let xorSonucu = 0;
    let hesapEkrani = document.getElementById('calcSteps');
    hesapEkrani.innerHTML = "<h4>Yazma Aşaması: 1 Olan Tüm Bitler XOR'lanıyor</h4>";

    // XOR hesaplama işlemi
    for (let i = 1; i <= toplamUzunluk; i = i + 1) {
        if (kelimeler[i].tip == 'data' && kelimeler[i].deger == 1) {
            xorSonucu = xorSonucu ^ i;
            let satir = "<div id='calc-step-" + i + "' class='calc-line'>" + kelimeler[i].ikilik + " (" + kelimeler[i].etiket + ")</div>";
            hesapEkrani.innerHTML = hesapEkrani.innerHTML + satir;
            turuncuParlat(i);
            await bekle(800);
        }
    }

    let sonParityIkili = ikiliSistemeCevir(xorSonucu, kUzunluk);
    hesapEkrani.innerHTML = hesapEkrani.innerHTML + "<div class='calc-result'>XOR Sonucu: " + sonParityIkili + "</div>";

    await adimiBekle();
    document.getElementById('memorySubtitle').innerText = "Kontrol bitleri yerleştiriliyor...";
    
    // Kontrol bitlerinin yerine yazılması
    for (let i = 1; i <= toplamUzunluk; i = i + 1) {
        if (kelimeler[i].tip == 'check') {
            let logaritma = Math.log2(i); 
            let harfSirasi = sonParityIkili.length - 1 - logaritma;
            let bitDegeri = parseInt(sonParityIkili[harfSirasi]);
            
            kelimeler[i].deger = bitDegeri;
            document.getElementById("val-" + i).innerText = bitDegeri;
            
            let htmlKutu = document.getElementById("bit-" + i);
            htmlKutu.classList.add('highlight-green');
            
            await bekle(400);
            htmlKutu.classList.remove('highlight-green');
            await bekle(200);
        }
    }
    document.getElementById('memorySubtitle').innerText = "Kontrol bitleri yerleştirildi. Hata oluşturmak için bir bite tıklayın.";

    document.getElementById('leftAllData').innerHTML = bellegiHTMLYap();
    document.getElementById('leftHammingCode').innerHTML = kontrolBitleriniHTMLYap(sonParityIkili);

    // Diziyi yedekle
    orijinalKelimeler = JSON.parse(JSON.stringify(kelimeler));
    animasyonCalisiyor = false;
    document.getElementById('startBtn').disabled = false;
    document.getElementById('randomErrorBtn').classList.remove('hidden');
}

async function hataOlusturVeyaSil(index) {
    if (animasyonCalisiyor == true) {
        return;
    }

    // Zaten hata varsa sil
    if (hataVarMi == true) {
        document.getElementById('randomErrorBtn').classList.add('hidden');
        document.getElementById('memorySubtitle').innerText = "Veri orijinal haline döndürüldü. Yeni bir hata oluşturabilirsiniz.";
        
        document.getElementById('rightErrorData').innerHTML = '-';
        document.getElementById('rightSyndrome').innerText = '-';
        document.getElementById('rightFixedData').innerHTML = '-';
        document.getElementById('rightStatus').innerText = 'Bekleniyor...';
        document.getElementById('rightStatus').style.color = "#e1e1e6";
        document.getElementById('calcSteps').innerHTML = '';

        // Orijinal yedeği geri al
        kelimeler = JSON.parse(JSON.stringify(orijinalKelimeler));
        hataVarMi = false;
        document.getElementById('randomErrorBtn').classList.remove('hidden');
        
        for (let i = 1; i <= toplamUzunluk; i = i + 1) {
            document.getElementById("val-" + i).innerText = kelimeler[i].deger;
            
            let sinifAdi = "";
            if (kelimeler[i].tip == 'check') {
                sinifAdi = "check-bit";
            } else {
                sinifAdi = "data-bit";
            }
            document.getElementById("bit-" + i).className = "bit-box fade-in " + sinifAdi;
        }
        return;
    }

    // Hata yoksa yeni hata oluştur
    animasyonCalisiyor = true;
    hataVarMi = true;
    
    if (kelimeler[index].deger == 1) {
        kelimeler[index].deger = 0;
    } else {
        kelimeler[index].deger = 1;
    }
    
    let htmlKutu = document.getElementById("bit-" + index);
    document.getElementById("val-" + index).innerText = kelimeler[index].deger;
    htmlKutu.classList.add('error-bit');
    
    document.getElementById('memorySubtitle').innerText = "Hata tespit (Okuma) süreci başlatıldı...";
    document.getElementById('rightErrorData').innerHTML = yanyanaYazHTML(index, '#f72585');
    document.getElementById('randomErrorBtn').classList.add('hidden');

    await hatayiBulVeDuzelt();
}

async function hatayiBulVeDuzelt() {
    let hesapEkrani = document.getElementById('calcSteps');
    hesapEkrani.innerHTML = "<h4>Okuma Aşaması: 1 Olan Tüm Bitler XOR'lanıyor</h4>";
    await bekle(1000);

    let hataYeri = 0;

    for (let i = 1; i <= toplamUzunluk; i = i + 1) {
        if (kelimeler[i].deger == 1) {
            hataYeri = hataYeri ^ i;
            let satir = "<div id='calc-step-" + i + "' class='calc-line'>" + kelimeler[i].ikilik + " (" + kelimeler[i].etiket + ")</div>";
            hesapEkrani.innerHTML = hesapEkrani.innerHTML + satir;
            turuncuParlat(i);
            await bekle(600);
        }
    }

    let hataYeriIkili = ikiliSistemeCevir(hataYeri, kUzunluk);
    hesapEkrani.innerHTML = hesapEkrani.innerHTML + "<div class='calc-result'>Sendrom: " + hataYeriIkili + " (" + hataYeri + ")</div>";
    await bekle(1500);

    document.getElementById('rightSyndrome').innerText = hataYeriIkili + " (" + hataYeri + ")";
    let durumYazisi = document.getElementById('rightStatus');

    if (hataYeri == 0) {
        durumYazisi.innerText = "Hata Yok, Güvenli.";
        durumYazisi.style.color = "#57cc99";
        document.getElementById('rightFixedData').innerHTML = yanyanaYazHTML(-1);
    } 
    else if (hataYeri <= toplamUzunluk) {
        durumYazisi.innerText = "Düzeltiliyor (Pozisyon: " + hataYeri + ")...";
        durumYazisi.style.color = "#f72585";
        
        await bekle(1500);
        
        // Yanlış olanı düzelt
        if (kelimeler[hataYeri].deger == 1) {
            kelimeler[hataYeri].deger = 0;
        } else {
            kelimeler[hataYeri].deger = 1;
        }
        
        document.getElementById("val-" + hataYeri).innerText = kelimeler[hataYeri].deger;
        
        let duzeltilenKutu = document.getElementById("bit-" + hataYeri);
        duzeltilenKutu.classList.remove('error-bit');
        duzeltilenKutu.classList.add('fixed-bit');
        
        durumYazisi.innerText = "Düzeltildi (Pozisyon: " + hataYeri + ")";
        durumYazisi.style.color = "#57cc99";
        
        document.getElementById('rightFixedData').innerHTML = yanyanaYazHTML(hataYeri, '#57cc99');
        document.getElementById('memorySubtitle').innerText = "Veri düzeltildi. Tekrar tıklayarak orijinal duruma dönebilirsiniz.";
    }
    
    animasyonCalisiyor = false;
}

async function rastgeleHataAnimasyonu() {
    if (animasyonCalisiyor == true || hataVarMi == true) return;
    
    animasyonCalisiyor = true;
    document.getElementById('randomErrorBtn').classList.add('hidden');

    let turSayisi = 15; // Işık kaç kere yer değiştirecek
    let rastgeleIndex = 1;

    // Rulet animasyonu
    for (let i = 0; i < turSayisi; i = i + 1) {
        rastgeleIndex = Math.floor(Math.random() * toplamUzunluk) + 1;
        let kutu = document.getElementById("bit-" + rastgeleIndex);
        
        kutu.classList.add('flash-pink');
        await bekle(100);
        kutu.classList.remove('flash-pink');
    }

    // Animasyon bitti, seçilen kartı kırmızı yapmak için normal fonksiyonu çağır
    animasyonCalisiyor = false; 
    hataOlusturVeyaSil(rastgeleIndex);
}