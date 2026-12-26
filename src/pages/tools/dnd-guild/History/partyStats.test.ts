import { expect, it } from "vitest";
import { getPartyStats } from "./partyStats";

it("учитывает смену спутников и показывает тройку, если она ходила без четвёртого", () => {
  const { cores } = getPartyStats([
    { party: ["А", "Б", "В", "Г", "Д"], status: "Успех" },
    { party: ["Е", "Г", "В", "Б", "А"], status: "Провал" },
    { party: ["А", "Б", "В", "В"], status: "Осложнения" },
  ]);
  expect(cores).toEqual([
    {
      members: ["А", "Б", "В"],
      total: 3,
      outcomes: { Успех: 1, Осложнения: 1, Провал: 1 },
    },
    {
      members: ["А", "Б", "В", "Г"],
      total: 2,
      outcomes: { Успех: 1, Осложнения: 0, Провал: 1 },
    },
  ]);
});

it("ранжирует всех героев, включая павших, без повторного учёта задания", () => {
  const { participants } = getPartyStats([
    { party: ["А", "Б"], casualties: ["Б", "В"], status: "Провал" },
    { party: ["Б"], status: "Успех" },
  ]);
  expect(participants.map(({ members, total }) => [members[0], total])).toEqual([
    ["Б", 2],
    ["А", 1],
    ["В", 1],
  ]);
});

it("считает совместные задания пары во всех составах и группирует полные составы", () => {
  const { pairs, parties } = getPartyStats([
    { party: ["А", "Б", "В"], status: "Успех" },
    { party: ["В", "Б", "А"], status: "Осложнения" },
    { party: ["Б", "А"], status: "Провал" },
  ]);

  expect(pairs).toHaveLength(3);
  expect(pairs[0]).toEqual({
    members: ["А", "Б"],
    total: 3,
    outcomes: { Успех: 1, Осложнения: 1, Провал: 1 },
  });
  expect(parties).toEqual([
    {
      members: ["А", "Б", "В"],
      total: 2,
      outcomes: { Успех: 1, Осложнения: 1, Провал: 0 },
    },
  ]);
});

it("учитывает каждого участника один раз и пропускает одиночные задания", () => {
  const { pairs, parties } = getPartyStats([
    { party: ["А", "А", "", "Б"], status: "Успех" },
    { party: ["А"], status: "Успех" },
    { party: [], status: "Провал" },
  ]);
  expect(pairs).toHaveLength(1);
  expect(pairs[0].total).toBe(1);
  expect(parties).toEqual([]);
});
