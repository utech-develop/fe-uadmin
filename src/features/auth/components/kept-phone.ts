/**
 * Phone number carried between sign-in and sign-up. Kept in memory on purpose: a
 * phone number must not end up in the address bar, browser history or storage.
 */
let phone = "";

export const keepPhone = (value: string) => {
  phone = value;
};
export const readPhone = () => phone;
