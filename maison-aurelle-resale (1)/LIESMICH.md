# Maison Aurelle mit Stripe (Secret Key)

1. Ordner bei vercel.com hochladen (oder per GitHub verbinden und "Import" wählen).
2. In Vercel unter Settings → Environment Variables eintragen:
   - STRIPE_SECRET_KEY = dein Schlüssel (sk_test_… zum Testen, sk_live_… live)
   - SITE_URL = https://deine-domain.de (optional)
3. Neu veröffentlichen. Mit der Testkarte 4242 4242 4242 4242 ausprobieren.

Produkte: Im Admin-Bereich (Passwort 8365) hochladen, dann "produkte.json exportieren",
die Datei im Projekt ersetzen und neu veröffentlichen. Der Server nimmt Preise nur aus
dieser Datei, nie vom Browser.

Wichtig: Das Admin-Passwort 8365 prüft nur der Browser und ist kein echter Schutz.
Den Secret Key niemals in index.html oder in Chats schreiben.

Preise: Beim Hochladen Neupreis (grau, durchgestrichen) und Dein Preis (rot) eingeben. Abgerechnet wird immer Dein Preis aus produkte.json.

Mehrere Produktbilder: Im Admin-Bereich beim Feld "Produktbilder" mehrere Dateien auswählen (bis zu 10, das erste ist das Titelbild). In produkte.json stehen sie als "img" (Titelbild) und "more" (weitere Bilder). Auf der Produktseite blättert man per Wischen, Pfeilen, Punkten oder Pfeiltasten durch die Bilder.
