const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const stores = await prisma.store.findMany({ select: { id: true, name: true } });

  for (const store of stores) {
    const orders = await prisma.order.findMany({
      where: { storeId: store.id },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });

    for (let i = 0; i < orders.length; i++) {
      await prisma.order.update({
        where: { id: orders[i].id },
        data: { storeOrderNumber: i + 1 },
      });
    }

    console.log(`Store "${store.name}" (id=${store.id}): ${orders.length} orders numbered`);
  }

  console.log("Done");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
