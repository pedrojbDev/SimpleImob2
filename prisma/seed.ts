import { PrismaClient, Role } from "@prisma/client";
import { hash } from "@node-rs/argon2";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await hash("Admin@12345", {
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1
  });

  const user = await prisma.user.upsert({
    where: {
      email: "admin@simpleimob.local"
    },
    create: {
      name: "Administrador",
      email: "admin@simpleimob.local",
      passwordHash,
      role: Role.admin
    },
    update: {
      name: "Administrador",
      passwordHash,
      role: Role.admin
    }
  });

  console.log("Usuario seed pronto:", {
    email: user.email,
    password: "Admin@12345"
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
