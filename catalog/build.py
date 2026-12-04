"""Builds catalog.html (A4, print to PDF with pdf.js)."""
import html

P = [
    dict(id="chocolate", name="Chocolate", ar="شيكولاتة", accent="#a8714f", glow="#5a3220",
         tag="Deep, velvety cocoa for mochas, shakes and desserts.",
         desc="A rich, rounded chocolate syrup that dissolves instantly into hot or iced drinks. Built for mochas, hot chocolate, frappés and milkshakes, and just as useful drizzled over cakes and puddings.",
         uses=["Mocha", "Hot chocolate", "Frappé", "Milkshake", "Desserts"],
         ing="Water, Sugar, Fructose Syrup, Glucose Syrup, Natural Chocolate Flavoring, Caramel (E150d), Citric Acid (E330) and Potassium Sorbate (Preservative)."),
    dict(id="mango", name="Mango", ar="مانجو", accent="#f5a623", glow="#7a4c06",
         tag="Sun-ripe tropical sweetness in every pour.",
         desc="Juicy, ripe mango flavour with a bright golden colour. Lifts iced teas, lemonades, smoothies and tropical cocktails, and makes an easy mango soda with sparkling water.",
         uses=["Smoothie", "Iced tea", "Lemonade", "Mocktail", "Soda"],
         ing="Water, Sucrose, Acidity Regulator (E331-E330), Taste Similar To Natural (E960-E626), Color Food (E102-E110), Potassium Sorbate (Preservative)."),
    dict(id="strawberry", name="Strawberry", ar="فراولة", accent="#ef3b36", glow="#6e0f0d",
         tag="Fresh-picked berry flavour, vivid red colour.",
         desc="A sweet, fragrant strawberry syrup with a vivid red colour. A favourite for milkshakes, strawberry lemonade, daiquiris and mojitos, and for topping ice cream and pancakes.",
         uses=["Milkshake", "Lemonade", "Daiquiri", "Mojito", "Ice cream"],
         ing="Water, Sucrose, Acidity Regulators (E331-E330), Nature Identical Flavoring (E960-E626), Food Coloring (E122) and Potassium Sorbate (Preservative)."),
    dict(id="bubblegum", name="Bubble Gum", ar="علكة", accent="#ec1f86", glow="#6b0a3c",
         tag="Playful, nostalgic and unmistakably pink.",
         desc="The fun classic. A sweet bubble gum flavour with a bold pink colour that turns milkshakes, Italian sodas, slushies and kids' drinks into a talking point.",
         uses=["Milkshake", "Italian soda", "Slush", "Frappé", "Kids' menu"],
         ing="Water, Sugar, Natural Flavor (Gum), Acidity Regulator (E331-E330), Flavor Similar To Natural (E960-E626), Food Color (E163), Potassium Sorbate (Preservative)."),
    dict(id="kiwi", name="Kiwi", ar="كيوي", accent="#8dbb45", glow="#34501a",
         tag="Tangy, green and refreshingly bright.",
         desc="A tangy-sweet kiwi profile with a fresh green colour. Great in mojitos, lemonades, iced teas and layered mocktails where colour matters as much as taste.",
         uses=["Mojito", "Lemonade", "Iced tea", "Mocktail", "Soda"],
         ing="Water, Sucrose, Acidity Regulators (E331-E330), Nature Identical Flavoring (E960-E626), Food Coloring (E102-E103) and Potassium Sorbate (Preservative)."),
    dict(id="coconut", name="Coconut", ar="جوز الهند", accent="#3aa6e0", glow="#11405c",
         tag="Creamy island flavour for coffee and cocktails.",
         desc="Smooth, creamy coconut that pairs naturally with coffee, chocolate and pineapple. Use it in iced lattes, piña coladas, smoothies and tropical desserts.",
         uses=["Iced latte", "Piña colada", "Smoothie", "Cold brew", "Desserts"],
         ing="Water, Sucrose, Acidity Regulators (E331-E330), Nature Identical Flavoring (E960-E626), Food Coloring (E211-E202) and Potassium Sorbate (Preservative)."),
    dict(id="pineapple", name="Pineapple", ar="أناناس", accent="#2f9a55", glow="#123d22",
         tag="Golden, juicy and tropical.",
         desc="Sweet and juicy pineapple with a sunny golden colour. Made for tropical cocktails and mocktails, iced teas, lemonades and fruit punches.",
         uses=["Piña colada", "Punch", "Iced tea", "Lemonade", "Mocktail"],
         ing="Water, Sucrose, Acidity Regulators (E331-E330), Nature Identical Flavoring (E960-E626), Food Coloring (E110-E102) and Potassium Sorbate (Preservative)."),
]

e = html.escape
TOTAL = 3 + len(P)


def footer(n):
    return f'<div class="foot"><span>Adurio · Professional Bar Solutions</span><span>{n:02d} / {TOTAL:02d}</span></div>'


def product_page(i, p):
    n = i + 3
    uses = "".join(f"<li>{e(u)}</li>" for u in p["uses"])
    return f"""
<section class="page product" style="--accent:{p['accent']};--glow:{p['glow']}">
  <div class="stripe"><i></i><i></i></div>
  <div class="ptop">
    <div>
      <div class="kicker">Syrup · Sugarcane Infusion</div>
      <h2>{e(p['name'])}</h2>
      <div class="ar" dir="rtl">شراب {e(p['ar'])}</div>
    </div>
    <img class="minilogo" src="img/logo.png" alt="Adurio">
  </div>
  <div class="stage"><img src="img/{p['id']}-front.png" alt="Adurio {e(p['name'])} syrup 1 L"></div>
  <div class="info">
    <p class="tag">{e(p['tag'])}</p>
    <p class="desc">{e(p['desc'])}</p>
    <h4>Perfect for</h4>
    <ul class="uses">{uses}</ul>
    <table class="spec">
      <tr><th>Size</th><td>1 Liter · 33.814 fl oz</td></tr>
      <tr><th>Dosage</th><td>1 part syrup : 8 parts</td></tr>
      <tr><th>Per 15 ml</th><td>39 kcal · 9.5 g sugars · 0 g fat</td></tr>
      <tr><th>Shelf life</th><td>18 months, cool &amp; dry place</td></tr>
      <tr><th>Origin</th><td>Made in Egypt · Italian taste</td></tr>
    </table>
    <h4>Ingredients</h4>
    <p class="ing">{e(p['ing'])}</p>
  </div>
  <div class="views">
    <figure><div><img src="img/{p['id']}-ingredients.png" alt=""></div><figcaption>Ingredients side</figcaption></figure>
    <figure><div><img src="img/{p['id']}-nutrition.png" alt=""></div><figcaption>Nutrition side</figcaption></figure>
    <figure class="nk"><div><img src="img/{p['id']}-neck.png" alt=""></div><figcaption>Neck label &amp; cap</figcaption></figure>
  </div>
  {footer(n)}
</section>"""


grid = "".join(
    f'<div class="cell" style="--accent:{p["accent"]}"><img src="img/{p["id"]}-front.png" alt=""><b>{e(p["name"])}</b><span dir="rtl">{e(p["ar"])}</span><em>p. {i+3:02d}</em></div>'
    for i, p in enumerate(P))

doc = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Adurio Syrup Catalog</title>
<style>
@font-face{{font-family:Outfit;src:url(fonts/Outfit.ttf);font-weight:100 900}}
@font-face{{font-family:Alexandria;src:url(fonts/Alexandria.ttf);font-weight:100 900}}
@page{{size:A4;margin:0}}
*{{box-sizing:border-box;margin:0;padding:0}}
html{{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
body{{font-family:Outfit,sans-serif;color:#eee;background:#555}}
.page{{width:210mm;height:297mm;position:relative;overflow:hidden;background:#0b0b0c;page-break-after:always;margin:0 auto}}
@media screen{{.page{{margin:10mm auto;box-shadow:0 4px 30px #0008}}}}
.serif{{font-family:'Bitstream Charter',Charter,Georgia,serif}}
[dir=rtl]{{font-family:Alexandria,sans-serif}}
.foot{{position:absolute;left:16mm;right:16mm;bottom:9mm;display:flex;justify-content:space-between;font-size:7.5pt;letter-spacing:.18em;text-transform:uppercase;color:#777}}
.flag{{display:flex;height:2.2mm;width:44mm}}.flag i{{flex:1}}.flag i:nth-child(1){{background:#139a43}}.flag i:nth-child(2){{background:#fff}}.flag i:nth-child(3){{background:#e0312b}}
.kicker{{font-size:8pt;letter-spacing:.35em;text-transform:uppercase;color:var(--accent,#bbb)}}

/* cover */
.cover .logo{{position:absolute;top:26mm;left:50%;transform:translateX(-50%);width:112mm}}
.cover .sub{{position:absolute;top:90mm;width:100%;text-align:center;letter-spacing:.5em;font-size:9.5pt;color:#bbb;text-transform:uppercase}}
.cover{{background:radial-gradient(ellipse 75% 30% at 50% 58%,#2a2a2f 0%,#0b0b0c 75%)}}
.cover .lineup{{position:absolute;top:122mm;left:14mm;width:182mm;height:auto;filter:drop-shadow(0 5mm 6mm #000a)}}
.cover h1{{position:absolute;top:244mm;width:100%;text-align:center;font-weight:700;font-size:24pt;letter-spacing:.06em}}
.cover .h1ar{{position:absolute;top:257mm;width:100%;text-align:center;font-size:12pt;color:#bbb}}
.cover .facts{{position:absolute;bottom:9mm;width:100%;text-align:center;font-size:7.5pt;letter-spacing:.3em;color:#888;text-transform:uppercase}}
.cover .flag{{position:absolute;top:232mm;left:0;width:210mm;height:1.6mm}}

/* intro */
.intro{{padding:20mm 16mm}}
.intro h2{{font-size:28pt;margin:3mm 0 6mm}}
.intro p.lead{{font-size:11.5pt;line-height:1.55;color:#cfcfcf;max-width:150mm}}
.stats{{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;margin:10mm 0}}
.stat{{border:1px solid #2a2a2e;border-radius:3mm;padding:5mm 4mm;background:#111114}}
.stat b{{display:block;font-size:20pt;font-weight:700;color:#fff}}
.stat span{{font-size:8.5pt;color:#999;line-height:1.35;display:block;margin-top:1.5mm}}
.intro h3{{font-size:10pt;letter-spacing:.3em;text-transform:uppercase;color:#999;margin:4mm 0 4mm}}
.grid{{display:grid;grid-template-columns:repeat(7,1fr);gap:2.5mm}}
.cell{{background:radial-gradient(ellipse 80% 60% at 50% 40%,#202024,#111113);border-radius:2.5mm;overflow:hidden;text-align:center;padding-bottom:3mm;border-top:.8mm solid var(--accent)}}
.cell img{{height:46mm;width:auto;max-width:100%;object-fit:contain;margin-top:3mm;filter:drop-shadow(0 2mm 2mm #0008)}}
.cell b{{display:block;font-size:8.5pt;margin-top:2mm}}
.cell span{{display:block;font-size:7.5pt;color:#aaa}}
.cell em{{display:block;font-style:normal;font-size:7pt;color:var(--accent);margin-top:1mm;letter-spacing:.1em}}
.usage{{margin-top:9mm;display:grid;grid-template-columns:1fr 1fr;gap:8mm;font-size:9.5pt;line-height:1.5;color:#bbb}}
.usage b{{color:#fff}}

/* product */
.product{{background:radial-gradient(ellipse 55% 42% at 30% 46%,var(--glow) 0%,#0b0b0c 72%)}}
.stripe{{position:absolute;top:0;left:0;right:0}}.stripe i{{display:block;height:1.6mm;background:#fff}}.stripe i+i{{height:2.4mm;background:var(--accent);margin-top:1mm}}
.ptop{{display:flex;justify-content:space-between;align-items:flex-start;padding:14mm 16mm 0}}
.ptop h2{{font-family:'Bitstream Charter',Charter,Georgia,serif;font-weight:700;font-size:38pt;color:var(--accent);text-transform:uppercase;line-height:1.05;margin-top:2mm}}
.ptop .ar{{font-size:13pt;color:#ccc;text-align:left;margin-top:1mm}}
.minilogo{{width:40mm}}
.stage{{position:absolute;left:12mm;top:52mm;width:82mm;height:150mm;display:flex;justify-content:center;align-items:flex-end}}
.stage img{{height:100%;width:auto;filter:drop-shadow(0 6mm 6mm #0009)}}
.info{{position:absolute;left:100mm;right:16mm;top:56mm}}
.tag{{font-size:12.5pt;font-weight:600;line-height:1.3;color:#fff}}
.desc{{font-size:9.2pt;line-height:1.55;color:#c4c4c4;margin:3mm 0 1mm}}
.info h4{{font-size:7.5pt;letter-spacing:.3em;text-transform:uppercase;color:var(--accent);margin:4.5mm 0 2mm}}
.uses{{list-style:none;display:flex;flex-wrap:wrap;gap:1.5mm}}
.uses li{{font-size:8pt;padding:1mm 3mm;border:1px solid var(--accent);border-radius:10mm;color:#eee}}
.spec{{width:100%;border-collapse:collapse;margin-top:5mm;font-size:8.4pt}}
.spec th{{text-align:left;font-weight:500;color:#888;padding:1.6mm 0;width:22mm;border-bottom:1px solid #2a2a2e}}
.spec td{{padding:1.6mm 0;border-bottom:1px solid #2a2a2e;color:#e6e6e6}}
.ing{{font-size:8pt;line-height:1.5;color:#aaa}}
.views{{position:absolute;left:16mm;right:16mm;top:210mm;height:68mm;display:grid;grid-template-columns:1fr 1fr 1fr;gap:5mm}}
.views figure{{background:linear-gradient(#141417,#0f0f11);border:1px solid #232327;border-top:.8mm solid var(--accent);border-radius:3mm;display:flex;flex-direction:column;align-items:center;padding:3mm 0 2.5mm}}
.views figure div{{height:57mm;display:flex;align-items:flex-end;justify-content:center;width:100%}}
.views img{{max-height:57mm;max-width:90%;filter:drop-shadow(0 3mm 3mm #0008)}}
.views .nk img{{max-height:57mm;max-width:100%}}
.views figcaption{{font-size:6.8pt;letter-spacing:.28em;text-transform:uppercase;color:#999;margin-top:2mm}}

/* back */
.back{{background:radial-gradient(ellipse 70% 50% at 50% 45%,#232327 0%,#0b0b0c 75%);text-align:center}}
.back .logo{{width:110mm;margin-top:42mm}}
.back .tl{{letter-spacing:.45em;text-transform:uppercase;font-size:9.5pt;color:#bbb;margin-top:6mm}}
.back .flag{{margin:8mm auto 0}}
.contact{{margin:24mm auto 0;width:150mm;display:grid;grid-template-columns:1fr 1fr;gap:6mm;text-align:left}}
.contact div{{border:1px solid #2a2a2e;border-radius:3mm;padding:6mm;background:#111114}}
.contact h4{{font-size:7.5pt;letter-spacing:.3em;text-transform:uppercase;color:#999;margin-bottom:3mm}}
.contact p{{font-size:10.5pt;line-height:1.55;color:#eee}}
.contact .big{{font-size:15pt;font-weight:600;letter-spacing:.04em}}
.made{{margin-top:16mm;font-size:9pt;color:#999;line-height:1.7}}
</style></head><body>

<section class="page cover">
  <img class="logo" src="img/logo.png" alt="Adurio">
  <div class="sub">The Real Italian Taste</div>
  <img class="lineup" src="img/lineup.png" alt="Adurio syrup range">
  <div class="flag"><i></i><i></i><i></i></div>
  <h1 class="serif">SYRUP COLLECTION</h1>
  <div class="h1ar" dir="rtl">مجموعة الشربات المركزة</div>
  <div class="facts">Professional Bar Solutions · Sugarcane Infusion · 1 Liter</div>
</section>

<section class="page intro">
  <div class="kicker">The collection</div>
  <h2 class="serif">Seven flavours. One standard.</h2>
  <p class="lead">Adurio syrups are concentrated, sugarcane-infused flavour syrups made for professionals: hotels, restaurants, coffee shops and bars, and just as at home in the kitchen. Each 1 litre bottle delivers consistent flavour and colour for cocktails, coffee and tea, milkshakes, cakes, puddings and desserts.</p>
  <div class="stats">
    <div class="stat"><b>1 L</b><span>Bottle size<br>33.814 fl oz</span></div>
    <div class="stat"><b>1 : 8</b><span>Recommended syrup<br>to drink ratio</span></div>
    <div class="stat"><b>39</b><span>kcal per 15 ml<br>serving · 0 g fat</span></div>
    <div class="stat"><b>18</b><span>Months shelf life<br>from production</span></div>
  </div>
  <h3>Range</h3>
  <div class="grid">{grid}</div>
  <div class="usage">
    <p><b>How to use.</b> Mix one part syrup with eight parts water, milk, coffee, tea or sparkling water, hot or cold. Adjust to taste for cocktails and desserts.</p>
    <p><b>Storage.</b> Keep in a cool, dry place. Valid for 18 months from the date of production. Nutrition values are per 15 ml serving, based on a 2,000 calorie diet.</p>
  </div>
  {footer(2)}
</section>

{''.join(product_page(i, p) for i, p in enumerate(P))}

<section class="page back">
  <img class="logo" src="img/logo.png" alt="Adurio">
  <div class="tl">Professional Bar Solutions</div>
  <div class="flag"><i></i><i></i><i></i></div>
  <div class="contact">
    <div><h4>Orders &amp; support</h4><p class="big">+01022828685<br>+01101075493</p></div>
    <div><h4>Produced by Zad Food</h4><p>Al-Obour, Arab Engineers Association,<br>Road 6, intersection with Road 11</p><p dir="rtl" style="margin-top:2mm;font-size:9.5pt;color:#bbb">العبور / جمعية المهندسين العرب<br>طريق 6 تقاطع طريق 11</p></div>
  </div>
  <p class="made">Made in Egypt · صنع في مصر<br>Artificial colors may have an effect on activity and attention in children.</p>
  {footer(TOTAL)}
</section>
</body></html>"""

open("catalog.html", "w", encoding="utf-8").write(doc)
print("pages:", TOTAL)
