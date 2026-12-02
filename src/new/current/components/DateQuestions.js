
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const pad = (n) => String(n).padStart(2, "0");

export const formatNumericDate = (date) =>
  `${pad(date.getUTCDate())}-${pad(date.getUTCMonth() + 1)}-${date.getUTCFullYear()}`;

export const formatLongDate = (date) => {
  const day = date.getUTCDate();
  return `${day}${ordinalSuffix(day)} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
};

function ordinalSuffix(day) {
  if (day % 100 >= 11 && day % 100 <= 13) return "th";
  if (day % 10 === 1) return "st";
  if (day % 10 === 2) return "nd";
  if (day % 10 === 3) return "rd";
  return "th";
}

const randomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const randomDate = () => {
  const year = Math.random() < 0.5 ? 2025 : 2026;
  const month = randomInt(0, 11);
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const day = randomInt(1, lastDay);

  return new Date(Date.UTC(year, month, day));
};

const shuffle = (items) =>
  [...items].sort(() => Math.random() - 0.5);

const makeOptions = (answer, candidates) => {
  const unique = [...new Set(candidates.filter((item) => item !== answer))];
  return shuffle([answer, ...shuffle(unique).slice(0, 3)]);
};

const makeQuestion = (prompt, answer, candidates, explanation = "") => ({
  prompt,
  answer,
  options: makeOptions(answer, candidates),
  explanation,
});

const addDays = (date, amount) =>
  new Date(Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate() + amount
  ));

export function makeDateQuestion(level, language = "en") {
  const date = randomDate();

  const day = date.getUTCDate();
  const month = date.getUTCMonth() + 1;
  const year = date.getUTCFullYear();

  const numeric = formatNumericDate(date);
  const long = formatLongDate(date);
  const isTe = language === "te";

  // LEVEL 1: Convert written date into DD-MM-YYYY
  if (level === "1") {
    const prompt = isTe
      ? `${long} ni date format lo raayandi.`
      : `Write ${long} in date format.`;

    const candidates = Array.from(
      { length: 6 },
      () => formatNumericDate(randomDate())
    );

    candidates.push(
      `${pad(day)}-${pad(month)}-${year + 1}`,
      `${pad(day)}-${pad((month % 12) + 1)}-${year}`
    );

    return makeQuestion(
      prompt,
      numeric,
      candidates,
      `${long} = ${numeric}`
    );
  }

  // LEVEL 2: Identify month and year
  if (level === "2") {
    const type = randomInt(0, 1);

    if (type === 0) {
      const answer = MONTHS[month - 1];

      const prompt = isTe
        ? `Okkavela Ivvala date ${numeric} ayithe, em month avtadi?`
        : `If today's date is ${numeric}, which month is it?`;

      return makeQuestion(
        prompt,
        answer,
        MONTHS,
        `Month: ${answer}`
      );
    }

    const answer = String(year);

    const prompt = isTe
      ? `Okkavela Ivvala date ${long} ayithe, em year avtadi?`
      : `If today's date is ${long}, which year is it?`;

    return makeQuestion(
      prompt,
      answer,
      ["2023", "2024", "2025", "2026", "2027", "2028"],
      `Year: ${answer}`
    );
  }

  // LEVEL 3: Find yesterday and tomorrow
  const direction = Math.random() < 0.5 ? 1 : -1;

  const resultDate = addDays(date, direction);
  const resultNumeric = formatNumericDate(resultDate);
  const resultLong = formatLongDate(resultDate);

  // Randomly choose the input date format
  const useLongFormat = Math.random() < 0.5;

  const displayedDate = useLongFormat ? long : numeric;

  const candidates = [
    formatNumericDate(addDays(date, direction * 2)),
    formatNumericDate(addDays(date, -direction)),
    formatNumericDate(addDays(date, direction * 3)),
    formatNumericDate(addDays(date, -direction * 2)),
  ];

  let prompt;

  if (isTe) {
    if (direction === 1) {
      prompt = `Okkavela Ivvala date ${displayedDate} ayithe, repu emi date avtadi?`;
    } else {
      prompt = `Okkavela Ivvala date ${displayedDate} ayithe, ninna emi date avtadi?`;
    }
  } else {
    if (direction === 1) {
      prompt = `If today's date is ${displayedDate}, what will tomorrow's date be?`;
    } else {
      prompt = `If today's date is ${displayedDate}, what was yesterday's date?`;
    }
  }

  return makeQuestion(
    prompt,
    resultNumeric,
    candidates,
    `${resultLong} = ${resultNumeric}`
  );
}
