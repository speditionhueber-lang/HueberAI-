const fs = require('fs');

const firstNames = ['Jakob', 'Anna', 'Michael', 'Sarah', 'Thomas', 'Laura', 'Andreas', 'Julia', 'Stefan', 'Lisa', 'Markus', 'Christina', 'Christian', 'Maria', 'Martin', 'Katharina', 'Johannes', 'Nicole', 'Alexander', 'Melanie'];
const lastNames = ['Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Meyer', 'Wagner', 'Becker', 'Schulz', 'Hoffmann', 'Schäfer', 'Koch', 'Bauer', 'Richter', 'Klein', 'Wolf', 'Schröder', 'Neumann', 'Schwarz', 'Zimmermann'];
const cities = ['Innsbruck', 'Wien', 'Salzburg', 'Graz', 'Linz', 'Klagenfurt', 'Villach', 'Wels', 'St. Pölten', 'Dornbirn'];
const streets = ['Hauptstraße', 'Bahnhofstraße', 'Dorfstraße', 'Schulstraße', 'Gartenstraße', 'Bergstraße', 'Waldstraße', 'Wiesenweg', 'Ringstraße', 'Lindenweg'];

let mockCustomers = [];

for (let i = 1; i <= 510; i++) {
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const city = cities[Math.floor(Math.random() * cities.length)];
  const street = streets[Math.floor(Math.random() * streets.length)] + ' ' + Math.floor(Math.random() * 100 + 1);
  const zip = '6' + Math.floor(Math.random() * 900 + 100);
  
  mockCustomers.push({
    id: 'cus_auto_' + i,
    kundenNummer: 'HUBI' + (1000 + i),
    name: firstName + ' ' + lastName,
    email: firstName.toLowerCase() + '.' + lastName.toLowerCase() + '@example.com',
    phone: '+43 ' + Math.floor(Math.random() * 900000000 + 100000000),
    createdAt: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString(),
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + firstName + i,
    address: {
      street: street,
      city: city,
      zip: zip,
      country: 'Österreich'
    },
    nameLower: (firstName + ' ' + lastName).toLowerCase(),
    abholadresse: {
      strasse: street + ', ' + city,
      stockwerk: Math.floor(Math.random() * 5).toString(),
      aufzug: Math.random() > 0.5 ? 'Ja' : 'Nein',
      entfernungLKW: (Math.floor(Math.random() * 4) * 5 + 5).toString()
    },
    zieladresse: {
      strasse: streets[Math.floor(Math.random() * streets.length)] + ' ' + Math.floor(Math.random() * 100 + 1) + ', ' + cities[Math.floor(Math.random() * cities.length)],
      stockwerk: Math.floor(Math.random() * 5).toString(),
      aufzug: Math.random() > 0.5 ? 'Ja' : 'Nein'
    },
    role: 'Kunde',
    status: Math.random() > 0.7 ? 'Abgeschlossen' : 'Interessent'
  });
}

let importedData = fs.readFileSync('src/lib/imported-data.ts', 'utf8');

// Find where handcraftedCustomers array is defined
const startIdx = importedData.indexOf('const handcraftedCustomers: Customer[] = [');
if (startIdx !== -1) {
  // We just inject our 500 customers into the array
  const insertIdx = importedData.indexOf('[', startIdx) + 1;
  const newContent = importedData.substring(0, insertIdx) + '\n  ' + mockCustomers.map(c => JSON.stringify(c)).join(',\n  ') + ',' + importedData.substring(insertIdx);
  fs.writeFileSync('src/lib/imported-data.ts', newContent);
  console.log("Injected 510 customers into handcraftedCustomers");
} else {
  console.log("Could not find handcraftedCustomers array");
}

