const fs = require('fs');

const firstNames = ['Alexander', 'Anna', 'Lukas', 'Julia', 'Martin', 'Lisa', 'Thomas', 'Laura', 'Stefan', 'Sophie', 'Michael', 'Sarah', 'Maximilian', 'Maria', 'David', 'Katharina', 'Christian', 'Elena', 'Andreas', 'Christina'];
const lastNames = ['Müller', 'Gruber', 'Schmidt', 'Wagner', 'Bauer', 'Weber', 'Steiner', 'Moser', 'Huber', 'Mayer', 'Pichler', 'Hofer', 'Fuchs', 'Eder', 'Winkler', 'Schmid', 'Reiter', 'Berger', 'Fischer', 'Koch'];
const cities = ['Wien', 'Graz', 'Linz', 'Salzburg', 'Innsbruck', 'Klagenfurt', 'Villach', 'Wels', 'St. Pölten', 'Dornbirn'];
const streets = ['Hauptstraße', 'Bahnhofstraße', 'Dorfstraße', 'Schulstraße', 'Kirchenplatz', 'Gartenstraße', 'Feldgasse', 'Waldstraße', 'Lindenweg', 'Bergstraße', 'Wiesenweg', 'Rathausplatz'];

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime())).toISOString();
}

const customers = [];

for (let i = 1; i <= 512; i++) {
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const name = `${firstName} ${lastName}`;
  const city = cities[Math.floor(Math.random() * cities.length)];
  const street = streets[Math.floor(Math.random() * streets.length)] + ' ' + Math.floor(Math.random() * 100);
  const zip = Math.floor(Math.random() * 9000 + 1000).toString();
  
  const destCity = cities[Math.floor(Math.random() * cities.length)];
  const destStreet = streets[Math.floor(Math.random() * streets.length)] + ' ' + Math.floor(Math.random() * 100);
  
  const kundenNummer = 'HUBI' + (1000 + i);
  const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`;
  const phone = '+43 ' + Math.floor(Math.random() * 900000000 + 100000000);
  
  const createdAt = randomDate(new Date(2025, 0, 1), new Date());
  
  const customer = {
    id: `cus_auto_${i}`,
    kundenNummer,
    name,
    email,
    phone,
    createdAt,
    avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${firstName}${i}`,
    address: {
      street,
      city,
      zip,
      country: 'Österreich'
    },
    nameLower: name.toLowerCase(),
    abholadresse: {
      strasse: `${street}, ${city}`,
      stockwerk: Math.floor(Math.random() * 5).toString(),
      aufzug: Math.random() > 0.5 ? 'Ja' : 'Nein',
      entfernungLKW: (Math.floor(Math.random() * 4 + 1) * 5).toString()
    },
    zieladresse: {
      strasse: `${destStreet}, ${destCity}`,
      stockwerk: Math.floor(Math.random() * 5).toString(),
      aufzug: Math.random() > 0.5 ? 'Ja' : 'Nein'
    }
  };
  
  // Randomize some inventory items
  if (Math.random() > 0.3) {
    customer.gegenstaende = {};
    customer.gegenstaende.kleineUmzugskartons = Math.floor(Math.random() * 20).toString();
    customer.gegenstaende.mittlereUmzugskartons = Math.floor(Math.random() * 30).toString();
    customer.gegenstaende.wohnzimmer = true;
    customer.gegenstaende.schlafzimmer = true;
    customer.gegenstaende.kueche = Math.random() > 0.5;
  }
  
  customers.push(customer);
}

const content = `import { Customer } from './types';

export const importedCustomers: Customer[] = ${JSON.stringify(customers, null, 2)};
`;

fs.writeFileSync('src/lib/imported-data.ts', content);
