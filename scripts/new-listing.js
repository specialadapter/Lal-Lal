#!/usr/bin/env node
// LalLal.com — interactive CLI to create new listings
// Usage: npm run new:business | new:group | new:event | new:info

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { $, question } from 'zx';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'content');

const type = process.argv[2];

if (!['business', 'group', 'event', 'info'].includes(type)) {
  console.error('Usage: npm run new:business | new:group | new:event | new:info');
  process.exit(1);
}

const plural = type + 's';
const dir = path.join(CONTENT_DIR, plural);

async function prompt(text, options = {}) {
  const answer = await question(text, options);
  return answer.trim();
}

async function main() {
  console.log(`\n📝 Creating new ${type} listing\n`);

  const name = await prompt('Name: ');
  if (!name) { console.error('Name is required'); process.exit(1); }

  const slug = name.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
  const filePath = path.join(dir, `${slug}.md`);

  if (fs.existsSync(filePath)) {
    const overwrite = await prompt(`File exists: ${filePath}. Overwrite? (y/N): `);
    if (overwrite.toLowerCase() !== 'y') { console.log('Aborted'); process.exit(0); }
  }

  const category = await prompt('Category: ');
  const description = await prompt('Description: ');

  let frontMatter = `---
name: "${name.replace(/"/g, '\\"')}"
category: "${category}"
description: "${description.replace(/"/g, '\\"')}"
type: "${type}"
`;

  if (type === 'business') {
    const address = await prompt('Address (optional): ');
    const phone = await prompt('Phone (optional): ');
    const email = await prompt('Email (optional): ');
    const website = await prompt('Website (optional): ');
    const hours = await prompt('Hours (e.g. "monday: 9-17\\ntuesday: 9-17", optional): ');
    const coords = await prompt('Coordinates "lat,lon" (optional): ');
    const tags = await prompt('Tags comma-separated (optional): ');
    const verified = await prompt('Last verified YYYY-MM-DD (optional): ');

    if (address) frontMatter += `address: "${address}"\n`;
    if (phone) frontMatter += `phone: "${phone}"\n`;
    if (email) frontMatter += `email: "${email}"\n`;
    if (website) frontMatter += `website: "${website}"\n`;
    if (hours) {
      frontMatter += `hours:\n`;
      hours.split('\n').forEach(line => {
        const [day, time] = line.split(':').map(s => s.trim());
        if (day && time) frontMatter += `  ${day}: "${time}"\n`;
      });
    }
    if (coords) {
      const [lat, lon] = coords.split(',').map(s => parseFloat(s.trim()));
      if (!isNaN(lat) && !isNaN(lon)) frontMatter += `coordinates: [${lat}, ${lon}]\n`;
    }
    if (tags) frontMatter += `tags: [${tags.split(',').map(t => `"${t.trim()}"`).join(', ')}]\n`;
    if (verified) frontMatter += `last_verified: "${verified}"\n`;
  }

  if (type === 'group') {
    const address = await prompt('Address (optional): ');
    const phone = await prompt('Phone (optional): ');
    const email = await prompt('Email (optional): ');
    const website = await prompt('Website/Social (optional): ');
    const meetingTime = await prompt('Meeting time (optional): ');
    const meetingLocation = await prompt('Meeting location (optional): ');
    const contactPerson = await prompt('Contact person (optional): ');
    const tags = await prompt('Tags comma-separated (optional): ');
    const verified = await prompt('Last verified YYYY-MM-DD (optional): ');

    if (address) frontMatter += `address: "${address}"\n`;
    if (phone) frontMatter += `phone: "${phone}"\n`;
    if (email) frontMatter += `email: "${email}"\n`;
    if (website) frontMatter += `website: "${website}"\n`;
    if (meetingTime) frontMatter += `meeting_time: "${meetingTime}"\n`;
    if (meetingLocation) frontMatter += `meeting_location: "${meetingLocation}"\n`;
    if (contactPerson) frontMatter += `contact_person: "${contactPerson}"\n`;
    if (tags) frontMatter += `tags: [${tags.split(',').map(t => `"${t.trim()}"`).join(', ')}]\n`;
    if (verified) frontMatter += `last_verified: "${verified}"\n`;
  }

  if (type === 'event') {
    const date = await prompt('Date YYYY-MM-DD: ');
    const endDate = await prompt('End date YYYY-MM-DD (optional): ');
    const startTime = await prompt('Start time HH:MM (optional): ');
    const endTime = await prompt('End time HH:MM (optional): ');
    const location = await prompt('Location: ');
    const cost = await prompt('Cost (optional): ');
    const bookingRequired = await prompt('Booking required? (y/N): ');
    const bookingUrl = await prompt('Booking URL (optional): ');
    const recurring = await prompt('Recurring? (weekly/fortnightly/monthly/annually, optional): ');
    const tags = await prompt('Tags comma-separated (optional): ');
    const verified = await prompt('Last verified YYYY-MM-DD (optional): ');

    frontMatter += `date: "${date}"\n`;
    if (endDate) frontMatter += `end_date: "${endDate}"\n`;
    if (startTime) frontMatter += `start_time: "${startTime}"\n`;
    if (endTime) frontMatter += `end_time: "${endTime}"\n`;
    frontMatter += `location: "${location}"\n`;
    if (cost) frontMatter += `cost: "${cost}"\n`;
    frontMatter += `booking_required: ${bookingRequired.toLowerCase() === 'y'}\n`;
    if (bookingUrl) frontMatter += `booking_url: "${bookingUrl}"\n`;
    if (recurring) frontMatter += `recurring: "${recurring}"\n`;
    if (tags) frontMatter += `tags: [${tags.split(',').map(t => `"${t.trim()}"`).join(', ')}]\n`;
    if (verified) frontMatter += `last_verified: "${verified}"\n`;
  }

  if (type === 'info') {
    const location = await prompt('Location/area (optional): ');
    const tags = await prompt('Tags comma-separated (optional): ');
    const verified = await prompt('Last verified YYYY-MM-DD (optional): ');

    if (location) frontMatter += `location: "${location}"\n`;
    if (tags) frontMatter += `tags: [${tags.split(',').map(t => `"${t.trim()}"`).join(', ')}]\n`;
    if (verified) frontMatter += `last_verified: "${verified}"\n`;
  }

  frontMatter += `---\n`;

  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, frontMatter);

  console.log(`\n✅ Created ${filePath}`);
  console.log(`💡 Run "npm run build" to generate the site, or "npm run dev" to preview`);
}

main().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});