/**
 * Phone number carried from sign-in to sign-up. Kept in memory on purpose: a
 * phone number must not end up in the address bar, browser history or storage.
 */
let phone = "";

export const keepSignupPhone = (value: string) => {
  phone = value;
};
export const readSignupPhone = () => phone;
