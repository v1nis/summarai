# 🛠️ Fix pro problémy s připojením k YouTube (No route to host)

Pokud vidíš chybu **[Errno 65] No route to host**, tvůj systém macOS blokuje spojení ze serveru na YouTube.

## 1. Povolení "Místní sítě" (macOS Sequoia / Sonoma)
macOS může blokovat tvůj Terminál nebo Python.
1. Otevři **Nastavení systému** -> **Soukromí a bezpečnost** -> **Místní síť**.
2. Najdi tvou aplikaci Terminálu (např. **Terminal**, **iTerm2** nebo **Kitty**).
3. Ujisti se, že je přepínač **ZAPNUTÝ**. Pokud byl zapnutý, zkus ho vypnout a znovu zapnout.

## 2. Problém s VPN
Pokud používáš VPN, zkus ji dočasně vypnout. Některé VPN špatně konfigurují směrování (routing) a způsobují, že se Python nedostane ven na internet.

## 3. Restartování serveru
Po změně nastavení nezapomeň restartovat server:
1. Jdi do terminálu, kde běží `server.py`.
2. Stiskni `Ctrl + C` pro zastavení.
3. Spusť znovu: `python3 server.py`
