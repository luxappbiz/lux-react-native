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

// Create a Date object from the SQL datetime string
export function convertDateTimeTo12HourTime(dateTimeString) {
  const date = new Date(dateTimeString);
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  const formattedMinutes = minutes < 10 ? '0' + minutes : minutes;
  return `${hours}:${formattedMinutes} ${ampm}`;
}
