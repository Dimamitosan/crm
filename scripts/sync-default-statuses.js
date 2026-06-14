const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const targets = [
  {
    name: "Не начато",
    aliases: ["создан", "начато", "не начато"],
  },
  {
    name: "Выполняется",
    aliases: ["в работе", "в процессе", "выполняется"],
  },
  {
    name: "Завершено",
    aliases: ["готово", "завершён", "завершен", "выполнен", "завершено"],
  },
];

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function isCorrupted(name) {
  return String(name || "").includes("?");
}

async function main() {
  const stores = await prisma.store.findMany({
    include: {
      statuses: {
        include: {
          orders: { select: { id: true } },
        },
        orderBy: { id: "asc" },
      },
    },
  });

  for (const store of stores) {
    let statuses = [...store.statuses];
    const corrupted = statuses.filter((status) => isCorrupted(status.name));
    const canonicalByName = {};

    for (let index = 0; index < targets.length; index += 1) {
      const target = targets[index];
      let chosen = statuses.find((status) => normalize(status.name) === normalize(target.name));

      if (!chosen) {
        chosen = statuses.find((status) => target.aliases.includes(normalize(status.name)));
      }

      if (!chosen && corrupted[index]) {
        chosen = corrupted[index];
      }

      if (!chosen) {
        chosen = await prisma.status.create({
          data: { name: target.name, storeId: store.id },
          include: { orders: { select: { id: true } } },
        });
        statuses.push(chosen);
      }

      if (chosen.name !== target.name) {
        chosen = await prisma.status.update({
          where: { id: chosen.id },
          data: { name: target.name },
          include: { orders: { select: { id: true } } },
        });
        statuses = statuses.map((status) => (status.id === chosen.id ? chosen : status));
      }

      canonicalByName[target.name] = chosen;
    }

    const canonicalIds = new Set(Object.values(canonicalByName).map((status) => status.id));

    for (const status of [...statuses]) {
      if (canonicalIds.has(status.id)) {
        continue;
      }

      const normalized = normalize(status.name);
      const matchedTarget = targets.find((target) => target.aliases.includes(normalized));

      if (matchedTarget) {
        const targetStatus = canonicalByName[matchedTarget.name];
        await prisma.order.updateMany({
          where: { statusId: status.id },
          data: { statusId: targetStatus.id },
        });
        await prisma.status.delete({ where: { id: status.id } });
        continue;
      }

      if (isCorrupted(status.name)) {
        await prisma.order.updateMany({
          where: { statusId: status.id },
          data: { statusId: canonicalByName[targets[0].name].id },
        });
        await prisma.status.delete({ where: { id: status.id } });
      }
    }
  }

  const result = await prisma.store.findMany({
    include: {
      statuses: {
        orderBy: { id: "asc" },
        select: { id: true, name: true },
      },
    },
  });

  console.log(JSON.stringify(result, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });