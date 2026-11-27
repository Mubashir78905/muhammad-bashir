/**
 * ROYAL FLOWER DECOR — FOUNDER PROFILE
 * Update the fields below for each founder. Leave contact fields blank until confirmed.
 */
const PROFILE = {
  name: 'Muhammad Bashir',
  title: 'Managing Partner',
  company: 'Royal Flower Decor',
  phone: '+923002076022',                 // e.g. +923001234567
  whatsapp: '+923002076022',              // e.g. 923001234567 (no +)
  email: 'fpbashir@gmail.com',                 // e.g. hello@example.com
  website: 'https://royalflowerdecor.pk/',
  profileUrl: 'https://mubashir.royalflowerdecor.pk/',
  instagram: '',             // optional official company Instagram URL
  facebook: ''               // optional official company Facebook URL
};

const get = id => document.getElementById(id);
get('year').textContent = String(new Date().getFullYear());
// All company links use the website URL in this one config.
for (const link of document.querySelectorAll('.brand-link, .primary-button.website, .work-link')) {
  link.href = PROFILE.website;
}

let toastTimeout;
function toast(message) {
  const element = get('toast');
  element.textContent = message;
  element.classList.add('visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => element.classList.remove('visible'), 2800);
}

function setupLink(id, url, missingMessage) {
  const element = get(id);
  if (url) {
    element.href = url;
    element.removeAttribute('aria-disabled');
  } else {
    element.removeAttribute('href');
    element.setAttribute('aria-disabled', 'true');
    element.setAttribute('role', 'link');
    element.tabIndex = 0;
    element.addEventListener('click', event => { event.preventDefault(); toast(missingMessage); });
    element.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault(); toast(missingMessage);
      }
    });
  }
}

const whatsappNumber = PROFILE.whatsapp.replace(/\D/g, '');
const phoneNumber = PROFILE.phone.replace(/[^+\d]/g, '');
// setupLink('whatsapp-link', whatsappNumber ? `https://wa.me/${whatsappNumber}` : '', 'WhatsApp number has not been added yet');
const whatsappMessage = `Hello ${PROFILE.name}, I would like to know more about your decoration services.`;

setupLink(
  'whatsapp-link',
  whatsappNumber ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}` : '',
  'WhatsApp number has not been added yet'
);
setupLink('call-link', phoneNumber ? `tel:${phoneNumber}` : '', 'Phone number has not been added yet');
setupLink('email-link', PROFILE.email ? `mailto:${PROFILE.email}` : '', 'Email address has not been added yet');
const inquiryMessage = `Hello ${PROFILE.name}, I'm planning an event and would like to discuss décor with Royal Flower Decor.\nEvent type: \nEvent date: \nVenue: `;
setupLink('event-whatsapp-link', whatsappNumber ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(inquiryMessage)}` : '', 'WhatsApp number has not been added yet');

for (const [id, url] of [['instagram-link', PROFILE.instagram], ['facebook-link', PROFILE.facebook]]) {
  const element = get(id);
  if (url) { element.href = url; element.hidden = false; }
}

function vcardEscape(value) {
  return String(value || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
}

get('save-contact').addEventListener('click', () => {
  const cardPhone = PROFILE.phone || (PROFILE.whatsapp ? '+' + PROFILE.whatsapp.replace(/\D/g, '') : '');
  if (!cardPhone && !PROFILE.email) {
    toast('Add a phone number or email before publishing');
    return;
  }
  const nameParts = PROFILE.name.trim().split(/\s+/);
  const lastName = nameParts.length > 1 ? nameParts.pop() : '';
  const firstNames = nameParts.join(' ');
  const lines = [
    'BEGIN:VCARD', 'VERSION:3.0',
    `N:${vcardEscape(lastName)};${vcardEscape(firstNames)};;;`,
    `FN:${vcardEscape(PROFILE.name)}`,
    `ORG:${vcardEscape(PROFILE.company)}`,
    `TITLE:${vcardEscape(PROFILE.title)}`
  ];
  if (cardPhone) lines.push(`TEL;TYPE=CELL:${vcardEscape(cardPhone)}`);
  if (PROFILE.email) lines.push(`EMAIL;TYPE=INTERNET:${vcardEscape(PROFILE.email)}`);
  if (PROFILE.profileUrl) lines.push(`URL:${PROFILE.profileUrl}`);
  lines.push('END:VCARD');
  const blob = new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/vcard;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = PROFILE.name.trim().replace(/\s+/g, '-') + '.vcf';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 3000);
  toast('Contact card ready to save');
});

async function copyProfileUrl(url) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(url);
    return true;
  }
  const field = document.createElement('textarea');
  field.value = url;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  const success = document.execCommand('copy');
  field.remove();
  return success;
}

get('share-profile').addEventListener('click', async () => {
  const url = PROFILE.profileUrl || window.location.href;
  try {
    if (navigator.share) {
      await navigator.share({ title: `${PROFILE.name} | ${PROFILE.company}`, text: `Connect with ${PROFILE.name}`, url });
    } else if (await copyProfileUrl(url)) {
      toast('Profile link copied');
    } else {
      toast('Could not copy the profile link');
    }
  } catch (error) {
    if (error.name !== 'AbortError') toast('Unable to share right now');
  }
});
