export const powerTrace = (base, exponent, modulus) => {
  let value = 1;
  return [...exponent.toString(2)].map((bit) => {
    const squared = (value * value) % modulus;
    value = bit === '1' ? (squared * base) % modulus : squared;
    return { bit, squared, value };
  });
};
