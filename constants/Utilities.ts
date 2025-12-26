
export const breakpoints = {
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200
};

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

export function getCurrentDateTime() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0'); // January is 0!
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

export function formatDate(dateString: string): string {
  if (!dateString) {
    return '';
  }
  const date = new Date(dateString.replace(" ", "T")); // ensure ISO format
  const days = ["Sun", "Mon", "Tues", "Wed", "Thurs", "Fri", "Sat"];
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const dayName = days[date.getDay()];
  const monthName = months[date.getMonth()];
  const day = date.getDate();
  const year = date.getFullYear();
  // Get ordinal suffix
  const getOrdinal = (n: number) => {
    if (n >= 11 && n <= 13) return `${n}th`;
    switch (n % 10) {
      case 1: return `${n}st`;
      case 2: return `${n}nd`;
      case 3: return `${n}rd`;
      default: return `${n}th`;
    }
  };
  const hours = date.getHours() % 12 || 12;
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const ampm = date.getHours() >= 12 ? 'PM' : 'AM';
  return `${dayName}, ${monthName} ${getOrdinal(day)} ${year} ${hours}:${minutes} ${ampm}`;
}

export function timeAgo(dateString) {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now - date;
  const diffSecs = Math.round(diffMs / 1000);
  const diffMins = Math.round(diffSecs / 60);
  const diffHours = Math.round(diffMins / 60);
  const diffDays = Math.round(diffHours / 24);
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMins < 1) {
    return 'Now';
  } else if (diffHours < 1) {
    return `${diffMins}m ago`;
  } else if (diffDays < 1) {
    return `${diffHours}hr ago`;
  } else if (diffMonths < 1) {
    const days = Math.floor(diffDays);
    const remainingHours = diffHours % 24;
    return remainingHours > 0
      ? `${days}d ${remainingHours}hr ago`
      : `${days}d ago`;
  } else {
    return `${diffMonths}mo ago`;
  }
}