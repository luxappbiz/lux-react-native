export function formatCurrency(number: any, currencySymbol = '$', decimalPlaces = 2) {
  number = parseInt(number)
  // Convert the number to a string to handle formatting
  let formattedNumber = number.toFixed(decimalPlaces).replace(/\d(?=(\d{3})+\.)/g, '$&,');
  // If there are no decimal places, remove the trailing '.00'
  if (decimalPlaces === 0) {
    formattedNumber = formattedNumber.split('.')[0];
  }
  // If the number is negative, we need to handle the placement of the minus sign
  if (number < 0) {
    return `-${currencySymbol}${formattedNumber.replace('-', '')}`;
  }
  return `${currencySymbol}${formattedNumber}`;
}