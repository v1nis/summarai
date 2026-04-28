# 🌐 Průvodce: Jak sdílet SUMMARAI AI s přáteli

Vytvořil jsem pro tebe všechna potřebná nastavení, aby tvůj web fungoval na internetu úplně stejně jako u tebe v počítači (včetně automatického stahování titulků).

## Krok 1: Nahrání kódu na GitHub (Zdarma)
Vercel potřebuje, aby byl tvůj kód na GitHubu. Pokud tam ještě nemáš účet, vytvoř si ho na [github.com](https://github.com).

1. Klikni na **New Repository**.
2. Pojmenuj ho např. `summarai-ai` a dej **Create**.
3. Nahraj tam všechny soubory ze složky `SUMMARAI AI` z tvé plochy (můžeš je tam prostě přetáhnout přes webové rozhraní GitHubu).

## Krok 2: Propojení s Vercel
1. Jdi na [vercel.com](https://vercel.com) a přihlas se pomocí svého GitHub účtu.
2. Klikni na **Add New** -> **Project**.
3. Vyber svůj repozitář `summarai-ai` a klikni na **Import**.
4. Klikni na **Deploy**.

## Krok 3: Hotovo! 🎉
Vercel během minuty vše připraví a dá ti odkaz (např. `https://summarai-ai.vercel.app`), který můžeš poslat kámošům.

---

### 💡 Důležité info pro kámoše:
- **API Klíč:** Aby jim AI fungovala, budou si muset v sekci **NASTAVENÍ** vložit svůj vlastní Google Gemini klíč (stejně jako jsi to dělal ty). Tím je zajištěno, že tvoje kvóta zůstane jen pro tebe.
- **Titulky:** Díky novému souboru `api/transcript.py`, který jsem ti vytvořil, jim bude fungovat i automatické stahování titulků bez nutnosti cokoliv instalovat!

### 💻 Jak teď testovat u sebe?
Tvůj lokální server (`server.py`) bude fungovat i nadále. Stačí ho zapnout jako obvykle. Úprava, kterou jsem udělal v `summarai.js`, je "chytrá" – pozná, jestli běžíš doma nebo na webu, a podle toho se zařídí.
