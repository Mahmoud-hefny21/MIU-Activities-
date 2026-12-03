const test = require('node:test');
const assert = require('node:assert/strict');
const { sanitizePublicClub } = require('../services/public-club-media');

test('club page gets mission, vision and social links from the Excel profile, never advisor or officer details', () => {
  const club = sanitizePublicClub({ id: 9, name: 'MSP', profile: { mission: ' Build skills ', vision: 'Lead in tech', facultyAdvisor: 'Dr. X',
    socialLinks: ['https://instagram.com/msp', 'javascript:alert(1)'] }, officers: { president: { phone: '0100' } } });
  assert.equal(club.mission, 'Build skills');
  assert.equal(club.vision, 'Lead in tech');
  assert.deepEqual(club.socialLinks, ['https://instagram.com/msp']);
  assert.equal(club.profile, undefined);
  assert.equal(club.officers, undefined);
  assert.doesNotMatch(JSON.stringify(club), /Dr\. X|0100/);
});
