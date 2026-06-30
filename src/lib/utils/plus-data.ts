// ============================================================
// VASTE MONTEURSNAMEN
// ============================================================
export const MONTEURS = [
  "Michel de Beer",
  "Dominic de Beer",
  "Jordy de Beer",
  "Johan Regterink",
  "Terice Poku",
  "Linda Regterink",
  "Annette de Beer",
  "Danny de Beer",
];

// ============================================================
// PLUS INDOOR ZONES (uit plaatsbepaling Excel V4)
// ============================================================
export const PLUS_ZONES_INDOOR = [
  { id: "1", naam: "1. AGF Tomaten" },
  { id: "2", naam: "2. AGF Bananen" },
  { id: "3", naam: "3. AGF Gekoelde Groenten" },
  { id: "4", naam: "4. Vleeswaren" },
  { id: "5", naam: "5. Vlees" },
  { id: "6", naam: "6. Kaas" },
  { id: "7", naam: "7. Borrel" },
  { id: "8", naam: "8. Brood" },
  { id: "9", naam: "9. Gebak" },
  { id: "10", naam: "10. Makerij" },
  { id: "11", naam: "11. Kantine (intern scherm)" },
  { id: "12a", naam: "12. Kassa 1" },
  { id: "12b", naam: "12. Kassa 2" },
  { id: "20", naam: "20. Algemeen Scherm" },
];

// ============================================================
// PLUS OUTDOOR LOCATIES (uit plaatsbepaling Excel V4 + Abcoude PDF)
// ============================================================
export const PLUS_OUTDOOR_LOCATIES = [
  { id: "O1", naam: "Etalagescherm" },
  { id: "O2", naam: "Mediaspeler Etalagescherm" },
  { id: "O3", naam: "Tourniquetscherm" },
  { id: "O4", naam: "Mediaspeler Tourniquetscherm" },
  { id: "O5", naam: "2e Etalagescherm (eventueel)" },
  { id: "O6", naam: "Mediaspeler 2e Etalagescherm (eventueel)" },
];

// ============================================================
// PLUS SCHERMLOCATIES voor intake plaatsbepaling
// ============================================================
export const PLUS_SCHERMLOCATIES = [
  "1. Etalagescherm",
  "2. Tourniquetscherm Links",
  "3. Tourniquetscherm Rechts",
  "4. AGF Tomaten",
  "5. AGF Bananen",
  "6. AGF Gekoelde Groenten",
  "7. Vleeswaren",
  "8. Vlees",
  "9. Kaas",
  "10. Borrel",
  "11. Brood",
  "12. Gebak",
  "13. Makerij",
  "14. Kantine (intern scherm)",
  "15. Algemeen Scherm",
  "16. Bloemen",
  "17. Diepvries",
  "18. Slijterij",
  "19. Statiegeld",
  "20. KW",
  "21. Grill Paté",
  "22. Drank",
  "23. Kassa 1",
  "24. Kassa 2",
  "25. Kassa 3",
  "26. Kassa 4",
  "27. Kassa 5",
];

// ============================================================
// OUTDOOR VELDEN per locatie (vaste vragen uit Excel)
// ============================================================
export const OUTDOOR_VELDEN = [
  { id: "bestaandeSituatie", label: "Bestaande situatie", type: "select",
    opties: ["Geen scherm", "Bestaand scherm – formaat/oriëntatie invullen", "Bestaand scherm landscape", "Bestaand scherm portrait"] },
  { id: "nieuweSituatie", label: "Nieuwe situatie", type: "select",
    opties: ["Nieuw 55\" scherm met behuizing monteren", "Nieuw 75\" scherm met behuizing monteren", "Speler achter bestaand scherm plaatsen", "Geen scherm gewenst"] },
  { id: "verlengingWand", label: "Verlenging of sprong naar de wand", type: "select",
    opties: ["Geen verlenging (tot 300 cm)", "Verlenging tot 450 cm", "Verlenging tot 600 cm", "Sprong naar de wand tot 150 cm"] },
  { id: "nieuweBeugel", label: "Nieuwe beugel nodig", type: "select",
    opties: ["Niet van toepassing", "Vloer-plafondbuis (als onderdeel van behuizing)", "Wandbeugel", "Anders"] },
  { id: "demontage", label: "Demontage bestaande setup nodig", type: "select",
    opties: ["Niet van toepassing", "Ja", "Nee"] },
  { id: "afvoer", label: "Afvoer bestaand scherm gewenst", type: "select",
    opties: ["Niet van toepassing", "Ja", "Nee"] },
  { id: "meerwerk", label: "Meerwerk boven standaardkosten", type: "select",
    opties: ["Geen meerwerk", "Verlenging tot 450 cm", "Verlenging tot 600 cm", "Sprong naar de wand tot 150 cm"] },
  { id: "voorzieningen", label: "Voorzieningen (stroom en netwerk)", type: "select",
    opties: ["Stroom en netwerk aanwezig", "Stroom en netwerk afgetekend", "Alleen stroom aanwezig", "Alleen netwerk aanwezig", "Nog te realiseren"] },
  { id: "bijzonderheden", label: "Overige bijzonderheden", type: "text" },
];

// ============================================================
// INDOOR VELDEN per zone (vaste vragen uit Excel)
// ============================================================
export const INDOOR_VELDEN = [
  { id: "bestaandeSituatie", label: "Bestaande situatie", type: "select",
    opties: ["Geen scherm", "Bestaand scherm landscape", "Bestaand scherm portrait", "Bestaand scherm portrait (kassa)"] },
  { id: "nieuweSituatie", label: "Nieuwe situatie", type: "select",
    opties: ["Geen scherm gewenst", "Speler achter bestaand scherm plaatsen", "Nieuw scherm monteren", "Nieuw scherm + speler monteren"] },
  { id: "nieuweBeugel", label: "Nieuwe beugel nodig", type: "select",
    opties: ["Niet van toepassing", "Wandbeugel", "Plafondbeugel", "Themaframe beugel", "Anders"] },
  { id: "demontage", label: "Demontage bestaande setup nodig", type: "select",
    opties: ["Niet van toepassing", "Ja", "Nee"] },
  { id: "afvoer", label: "Afvoer bestaand scherm gewenst", type: "select",
    opties: ["Niet van toepassing", "Ja", "Nee"] },
  { id: "meerwerk", label: "Meerwerk boven standaardkosten speler of scherm", type: "select",
    opties: ["Geen meerwerk", "Verlenging tot 450 cm", "Verlenging tot 600 cm", "Sprong naar de wand tot 150 cm"] },
  { id: "voorzieningen", label: "Voorzieningen (stroom en netwerk)", type: "select",
    opties: ["Stroom en netwerk aanwezig", "Stroom en netwerk afgetekend", "Alleen stroom aanwezig", "Alleen netwerk aanwezig", "Nog te realiseren"] },
  { id: "bijzonderheden", label: "Overige bijzonderheden", type: "text" },
];
