
const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const EVENTS = [
  { name: "New Year's Day", date: "01-01", te: "New Year Day" },
  { name: "Republic Day", date: "26-01", te: "Republic Day" },
  { name: "Independence Day", date: "15-08", te: "Independence Day" },
  { name: "Gandhi Jayanti", date: "02-10", te: "Gandhi Jayanti" },
  { name: "Children's Day", date: "14-11", te: "Children's Day" },
  { name: "Christmas", date: "25-12", te: "Christmas" },
];

const shuffle = (items) => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

const getWeekday = (day, month, year) => {
  return WEEKDAYS[
    new Date(Date.UTC(year, month - 1, day)).getUTCDay()
  ];
};

const ordinal = (day) => {
  const mod100 = day % 100;

  if (mod100 >= 11 && mod100 <= 13) {
    return `${day}th`;
  }

  return `${day}${
    day % 10 === 1
      ? "st"
      : day % 10 === 2
      ? "nd"
      : day % 10 === 3
      ? "rd"
      : "th"
  }`;
};

const makeOptions = (answer) => {
  return shuffle([
    answer,
    ...shuffle(WEEKDAYS.filter((day) => day !== answer)).slice(0, 3),
  ]);
};

export function makeYearQuestion(level, language) {
  const year = Math.random() < 0.5 ? 2025 : 2026;

  let day;
  let month;
  let prompt;

  if (level === "1") {
    const monthLengths = [
      31,
      year % 4 === 0 ? 29 : 28,
      31,
      30,
      31,
      30,
      31,
      31,
      30,
      31,
      30,
      31,
    ];

    month = Math.floor(Math.random() * 12) + 1;

    day =
      Math.floor(Math.random() * monthLengths[month - 1]) + 1;

    const monthName = new Date(
      Date.UTC(year, month - 1, 1)
    ).toLocaleString("en-US", {
      month: "long",
      timeZone: "UTC",
    });

    prompt =
      language === "te"
        ? `${ordinal(day)} ${monthName} ${year} ee day avvutundi?`
        : `What day of the week is ${ordinal(day)} ${monthName} ${year}?`;
  } else {
    const event =
      EVENTS[Math.floor(Math.random() * EVENTS.length)];

    [day, month] = event.date.split("-").map(Number);

    const monthName = new Date(
      Date.UTC(year, month - 1, 1)
    ).toLocaleString("en-US", {
      month: "long",
      timeZone: "UTC",
    });

    prompt =
      language === "te"
        ? `${event.te} ${year} lo ee day avvutundi? (${ordinal(day)} ${monthName})`
        : `What day is ${event.name} in ${year}? (${ordinal(day)} ${monthName})`;
  }

  const answer = getWeekday(day, month, year);

  return {
    prompt,
    answer,
    options: makeOptions(answer),
  };
}
