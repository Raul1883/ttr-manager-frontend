import type { Quest } from "./HistoryMain";

export type PartyStats = {
  members: string[];
  total: number;
  outcomes: Record<Quest["status"], number>;
};

function recordQuest(
  groups: Map<string, PartyStats>,
  members: string[],
  status: Quest["status"],
) {
  const key = JSON.stringify(members);
  let group = groups.get(key);
  if (!group) {
    group = {
      members,
      total: 0,
      outcomes: { Успех: 0, Осложнения: 0, Провал: 0 },
    };
    groups.set(key, group);
  }
  group.total++;
  group.outcomes[status]++;
}

function byFrequency(groups: Map<string, PartyStats>) {
  return [...groups.values()].sort(
    (a, b) =>
      b.total - a.total ||
      a.members.join(", ").localeCompare(b.members.join(", "), "ru"),
  );
}

function repeatedCores(cores: Map<string, PartyStats>) {
  const hiddenTriples = new Set<PartyStats>();
  for (const quartet of cores.values()) {
    if (quartet.members.length !== 4 || quartet.total < 2) continue;

    // Если число заданий совпало, четвёртый герой всегда ходил с этой тройкой.
    for (const member of quartet.members) {
      const triple = quartet.members.filter((name) => name !== member);
      const group = cores.get(JSON.stringify(triple));
      if (group && group.total === quartet.total) hiddenTriples.add(group);
    }
  }
  return byFrequency(cores).filter(
    (group) => group.total > 1 && !hiddenTriples.has(group),
  );
}

export function getPartyStats(
  quests: Pick<Quest, "party" | "status" | "casualties">[],
) {
  const participants = new Map<string, PartyStats>();
  const pairs = new Map<string, PartyStats>();
  const cores = new Map<string, PartyStats>();
  const parties = new Map<string, PartyStats>();

  for (const { party, status, casualties } of quests) {
    const members = [...new Set(party?.filter(Boolean))].sort();
    for (const name of new Set([...members, ...(casualties ?? [])])) {
      if (name) recordQuest(participants, [name], status);
    }
    if (members.length < 2) continue;

    recordQuest(parties, members, status);
    for (const [firstIndex, first] of members.entries()) {
      for (let secondIndex = firstIndex + 1; secondIndex < members.length; secondIndex++) {
        const second = members[secondIndex];
        recordQuest(pairs, [first, second], status);
        for (let thirdIndex = secondIndex + 1; thirdIndex < members.length; thirdIndex++) {
          const triple = [first, second, members[thirdIndex]];
          recordQuest(cores, triple, status);
          for (const fourth of members.slice(thirdIndex + 1)) {
            recordQuest(cores, [...triple, fourth], status);
          }
        }
      }
    }
  }

  return {
    participants: byFrequency(participants),
    pairs: byFrequency(pairs),
    cores: repeatedCores(cores),
    parties: byFrequency(parties).filter((group) => group.total > 1),
  };
}
