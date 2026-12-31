// Wołacz („Agnieszka” → „Agnieszko”), zdrobnienia i link z filmem. Działa w przeglądarce, nic nie jest wysyłane.
(function (g) {
  // zwroty z filmów, w których jeże mówią imię na głos: te same słowa, więc dostajesz film z głosem
  const Z_GLOSEM = { Agnieszko: "agnieszka", Doroto: "dorota", Grzegorzu: "grzegorz", Krysiu: "krystyna", "Bożenko": "bozena", "Józefie": "jozef", "Grażynko": "grazyna", "Ryśku": "ryszard", Wojtku: "wojciech", Jurku: "jerzy", Marku: "marek", Moniko: "monika", Staszku: "stanislaw", Zosiu: "zofia", Asiu: "joanna", Magdo: "magdalena", Gosiu: "malgorzata", Janeczko: "janina", Janku: "jan", Piotrze: "piotr", Halinko: "halina", Krzysiu: "krzysztof", Aniu: "anna", Marysiu: "maria", Teresko: "teresa", Elu: "elzbieta", Kasiu: "katarzyna", Andrzeju: "andrzej", Basiu: "barbara", Ewo: "ewa" };
  const CIEPLO = { Krystyna: "Krysiu", "Bożena": "Bożenko", "Grażyna": "Grażynko", Ryszard: "Ryśku", Wojciech: "Wojtku", Jerzy: "Jurku", "Stanisław": "Staszku", Zofia: "Zosiu", Joanna: "Asiu", Magdalena: "Magdo", "Małgorzata": "Gosiu", Janina: "Janeczko", Jan: "Janku", Halina: "Halinko", Krzysztof: "Krzysiu", Anna: "Aniu", Maria: "Marysiu", Teresa: "Teresko", "Elżbieta": "Elu", Katarzyna: "Kasiu", Barbara: "Basiu" };
  const WYJ = {
    "Paweł": "Pawle", Aleksander: "Aleksandrze", Kacper: "Kacprze", Kasper: "Kasprze", Ksenia: "Ksenio", "Zoja": "Zoju", Gaja: "Gaju", Maja: "Maju", Kaja: "Kaju", Mama: "Mamo", Tata: "Tato", Babcia: "Babciu", Dziadek: "Dziadku", Ciocia: "Ciociu", Wujek: "Wujku", Ingrid: "Ingrid", Nel: "Nel", Nicole: "Nicole", Piotrek: "Piotrku", Terenia: "Tereniu" };
  const U = new Set("Ola Ala Ela Ula Pola Tola Lola Lila Nela Hela Fela Mela Bela Dela Gabrysia".split(" "));
  const SKROTY = { Kasia: "Katarzyna", Ania: "Anna", Asia: "Joanna", Basia: "Barbara", Gosia: "Małgorzata", Małgosia: "Małgorzata", Zosia: "Zofia", Ela: "Elżbieta", Krysia: "Krystyna", Marysia: "Maria", Magda: "Magdalena", Madzia: "Magdalena", Aga: "Agnieszka", Ola: "Aleksandra", Ala: "Alicja", Ula: "Urszula", Jola: "Jolanta", Danusia: "Danuta", Danka: "Danuta", Hania: "Hanna", Renia: "Renata", Jadzia: "Jadwiga", Bożenka: "Bożena", Halinka: "Halina", Terenia: "Teresa", Dorotka: "Dorota", Ewka: "Ewa", Zuzia: "Zuzanna", Iza: "Izabela", Gabrysia: "Gabriela", Mirka: "Mirosława", Wiesia: "Wiesława", Stasia: "Stanisława", Lucyna: "Lucyna", Marta: "Marta", Wojtek: "Wojciech", Jurek: "Jerzy", Rysiek: "Ryszard", Staszek: "Stanisław", "Staś": "Stanisław", Janek: "Jan", "Jaś": "Jan", Krzysiek: "Krzysztof", "Krzyś": "Krzysztof", Piotrek: "Piotr", Tomek: "Tomasz", Andrzejek: "Andrzej", Grzesiek: "Grzegorz", "Grześ": "Grzegorz", Bartek: "Bartłomiej", Maciek: "Maciej", Romek: "Roman", Zbyszek: "Zbigniew", Kazik: "Kazimierz", Heniek: "Henryk", Mietek: "Mieczysław", Tadek: "Tadeusz", Darek: "Dariusz", Mariuszek: "Mariusz", Jarek: "Jarosław", Mirek: "Mirosław", "Sławek": "Sławomir", Przemek: "Przemysław", Leszek: "Leszek", Kuba: "Jakub", Michałek: "Michał", Adaś: "Adam", Olek: "Aleksander", Antek: "Antoni", Franek: "Franciszek", Józek: "Józef", Edek: "Edward", Bogdan: "Bogdan", Bolek: "Bolesław", Lolek: "Karol", Władek: "Władysław", Wiesiek: "Wiesław", Czesiek: "Czesław", Szymek: "Szymon", Filipek: "Filip", Mikołajek: "Mikołaj", Mateuszek: "Mateusz", Patrycjusz: "Patrycjusz", Radek: "Radosław", Irka: "Irena", Sabinka: "Sabina", Lidka: "Lidia", Beatka: "Beata", Wiola: "Wioletta", Violetta: "Wioletta", Wera: "Weronika", Karolinka: "Karolina", Natalka: "Natalia", Justynka: "Justyna", Martynka: "Martyna", Alka: "Alicja", Tosia: "Antonina", Marcinek: "Marcin", Pawełek: "Paweł" };
  const duza = (s) => s.replace(/(^|[\s-])(\p{L})/gu, (_, a, b) => a + b.toLocaleUpperCase("pl"));
  const czyste = (s, n) => String(s || "").normalize("NFC").replace(/[^\p{L}\s.&-]/gu, "").replace(/\s+/g, " ").trimStart().slice(0, n || 24);
  const kon = (s, z, na) => s.slice(0, s.length - z) + na;
  // samo imię dostaje ciepłą formę („Krysiu”), a „Pani Krystyna” zostaje przy „Pani Krystyno”
  function wolacz(slowo, wZdaniu) {
    const s = duza(slowo.trim()); if (!s) return "";
    if (/\s/.test(s)) return s.split(/\s+/).map((x) => wolacz(x, true)).join(" ");
    if (!wZdaniu && CIEPLO[s]) return CIEPLO[s]; if (/^(Kochana|Droga|Najdroższa|Najmilsza|Miła|Moja|Nasza)$/.test(s)) return s;
    if (s === "I") return "i"; if (s === "Pani") return "Pani"; if (s === "Pan") return "Panie";
    if (WYJ[s]) return WYJ[s]; if (U.has(s)) return kon(s, 1, "u");
    const k = (r) => r.test(s);
    if (k(/a$/i)) {
      if (k(/(si|zi|ci|dzi)a$/) || (k(/(ni|li)a$/) && s.length <= 5 && !k(/^(Julia|Lidia|Delia|Celia|Tilia|Lilia|Emilia)$/))) return kon(s, 1, "u"); // Zuziu, Haniu
      return kon(s, 1, "o");
    }
    if (k(/[eioóuyąę]$/i)) return s; // Antoni, Jerzy, Bruno
    if (k(/[sczn]iek$/)) return kon(s, 4, { s: "ś", c: "ć", z: "ź", n: "ń" }[s.at(-4)] + "ku"); // Grześku, Maćku
    if (k(/ek$/)) return kon(s, 2, "ku");
    if (k(/ś$/)) return kon(s, 1, "siu"); if (k(/ń$/)) return kon(s, 1, "niu"); if (k(/ć$/)) return kon(s, 1, "ciu"); if (k(/ź$/)) return kon(s, 1, "ziu");
    if (k(/sł$/)) return kon(s, 2, "śle"); if (k(/ł$/)) return kon(s, 1, "le");
    if (k(/(sz|cz|rz|ż|ch|h|k|g|j|l|c)$/)) return s + "u";
    if (k(/st$/)) return kon(s, 2, "ście"); if (k(/t$/)) return kon(s, 1, "cie"); if (k(/zd$/)) return kon(s, 2, "ździe"); if (k(/d$/)) return s + "zie";
    if (k(/r$/)) return s + "ze"; if (k(/x$/)) return kon(s, 1, "ksie"); if (k(/v$/)) return s + "ie";
    return s + "ie"; // Adamie, Szymonie, Jakubie
  }
  const BRZYDKIE = /(kurw|kurew|chuj|huj|pierd|jeb|pizd|cip[aoy]|dziwk|suk[ao]\b|spier|dup[aoy]|gówn|gown|debil|idiot|krety|szmat|fuck|nazi|hitler|śmier[ćd]|zdech)/i;
  const dobre = (s) => !BRZYDKIE.test(s.replace(/[\s.-]/g, ""));
  const doB = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const zB = (s) => new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));
  const koduj = (zwrot, od) => doB(zwrot + (od ? "|" + od : ""));
  function dekoduj(h) {
    try { const [z, o] = zB(h.replace(/^#/, "")).split("|"), zwrot = czyste(z).trim(), od = czyste(o, 28).trim(); return { zwrot: dobre(zwrot) ? zwrot : "", od: dobre(od) ? od : "" }; } catch (e) { return { zwrot: "", od: "" }; }
  }
  g.Imiona = { wolacz, duza, czyste, dobre, koduj, dekoduj, SKROTY, Z_GLOSEM };
})(typeof window === "undefined" ? globalThis : window);
