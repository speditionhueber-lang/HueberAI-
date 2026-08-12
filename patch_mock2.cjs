const fs = require('fs');

let code = fs.readFileSync('src/lib/imported-data.ts', 'utf8');

const replaceStr = "export const importedCustomers: Customer[] = handcraftedCustomers;";

const generateLogic = `
const firstNames = ["Lukas", "Leon", "Maximilian", "Paul", "Elias", "Jonas", "Finn", "Noah", "Luis", "Ben", "Felix", "David", "Julian", "Luca", "Jakob", "Jan", "Tim", "Moritz", "Philipp", "Alexander", "Mia", "Emma", "Hannah", "Sophia", "Anna", "Emilia", "Lina", "Marie", "Lena", "Mila", "Lea", "Amelie", "Johanna", "Leonore", "Charlotte", "Sophie", "Lilly", "Clara", "Nele", "Laura"];
const lastNames = ["Müller", "Schmidt", "Schneider", "Fischer", "Weber", "Meyer", "Wagner", "Becker", "Schulz", "Hoffmann", "Schäfer", "Koch", "Bauer", "Richter", "Klein", "Wolf", "Schröder", "Neumann", "Schwarz", "Zimmermann", "Braun", "Krüger", "Hofmann", "Hartmann", "Lange", "Schmitt", "Werner", "Schmitz", "Krause", "Meier"];
const cities = ["Wien", "Graz", "Linz", "Salzburg", "Innsbruck", "Klagenfurt", "Villach", "Wels", "St. Pölten", "Dornbirn"];
const streets = ["Hauptstraße", "Bahnhofstraße", "Wiener Straße", "Linzer Straße", "Dorfplatz", "Kirchenplatz", "Ringstraße", "Schubertstraße", "Mozartstraße", "Rathausplatz"];

function generateMockCustomers(count: number): Customer[] {
  const generated: Customer[] = [];
  for (let i = 0; i < count; i++) {
    const fn = firstNames[Math.floor(Math.random() * firstNames.length)];
    const ln = lastNames[Math.floor(Math.random() * lastNames.length)];
    const city1 = cities[Math.floor(Math.random() * cities.length)];
    const city2 = cities[Math.floor(Math.random() * cities.length)];
    const street1 = streets[Math.floor(Math.random() * streets.length)] + " " + Math.floor(Math.random() * 100);
    const street2 = streets[Math.floor(Math.random() * streets.length)] + " " + Math.floor(Math.random() * 100);
    
    // Distribute creation dates over the last 12 months
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 365));
    
    // Distribute moving dates over the next 6 months
    const moveDate = new Date();
    moveDate.setDate(moveDate.getDate() + Math.floor(Math.random() * 180));
    
    generated.push({
      id: "mock_" + i,
      kundenNummer: "HUBM" + String(i).padStart(4, '0'),
      name: fn + " " + ln,
      email: fn.toLowerCase() + "." + ln.toLowerCase() + "@example.com",
      phone: "+43 664 " + Math.floor(1000000 + Math.random() * 9000000),
      createdAt: date.toISOString(),
      avatarUrl: "https://picsum.photos/seed/" + fn + ln + "/40/40",
      address: {
        street: street1,
        city: city1,
        zip: String(1000 + Math.floor(Math.random() * 8000)),
        country: "Österreich"
      },
      nameLower: (fn + " " + ln).toLowerCase(),
      abholadresse: {
        strasse: street1 + ", " + city1,
        stockwerk: String(Math.floor(Math.random() * 5)),
        aufzug: Math.random() > 0.5 ? "Ja" : "Nein",
        entfernungLKW: String(Math.floor(Math.random() * 30)),
        gebaeudetyp: "Neubau"
      },
      zieladresse: {
        strasse: street2 + ", " + city2,
        stockwerk: String(Math.floor(Math.random() * 5)),
        aufzug: Math.random() > 0.5 ? "Ja" : "Nein",
        entfernungLKW: String(Math.floor(Math.random() * 30)),
        gebaeudetyp: "Neubau"
      },
      umzugsdetails: {
        gewuenschterUmzugstermin: moveDate.toLocaleDateString('de-DE'),
      },
      gegenstaende: {
      },
      nebenleistungen: {
        verpacken: false,
        auspacken: false,
        moebelmontage: false,
        transportVersicherung: false,
        beEntladeversicherung: false
      }
    });
  }
  return generated;
}

export const importedCustomers: Customer[] = [...handcraftedCustomers, ...generateMockCustomers(540 - handcraftedCustomers.length)];
`;

if (code.includes(replaceStr)) {
  code = code.replace(replaceStr, generateLogic);
  fs.writeFileSync('src/lib/imported-data.ts', code);
} else {
  console.log("Could not find replaceStr, maybe already patched?");
}
