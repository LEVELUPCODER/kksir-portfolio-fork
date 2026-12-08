// The profile stores the phone number without a country code (e.g. "9102197734").
// Show it as "(+91) 9102197734", without doubling the prefix if the admin typed one.
// A bare leading "91" is only a country code when ten digits follow it, since
// Indian mobile numbers can themselves start with 91.
export function formatPhone(phone) {
  let number = String(phone || '').trim().replace(/^\(?\+91\)?[\s-]*/, '');
  const bare = number.match(/^91[\s-]*(.*)$/);
  if (bare && bare[1].replace(/\D/g, '').length === 10) number = bare[1];
  return number ? `(+91) ${number}` : '';
}
