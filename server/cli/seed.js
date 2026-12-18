import { env } from "../config/env.js";
import { connectDatabase, disconnectDatabase } from "../db/connection.js";
import { EventModel } from "../db/models/Event.js";
import { HomeConfigModel } from "../db/models/HomeConfig.js";
import { ProjectModel } from "../db/models/Project.js";
import { UserModel } from "../db/models/User.js";
import { hashPassword } from "../lib/crypto.js";
import {
  DEFAULT_EVENTS,
  DEFAULT_HOME_CONFIG,
  DEFAULT_PROJECTS,
} from "../lib/defaultData.js";

async function seedDatabase() {
  await connectDatabase();

  // 1. Seed initial HomeConfig if missing
  await HomeConfigModel.findOneAndUpdate(
    { key: "primary" },
    { $setOnInsert: DEFAULT_HOME_CONFIG },
    { upsert: true, new: true }
  );

  // 2. Seed initial Events cleanly by slug
  for (const eventData of DEFAULT_EVENTS) {
    await EventModel.findOneAndUpdate(
      { slug: eventData.slug },
      { $setOnInsert: eventData },
      { upsert: true, new: true }
    );
  }

  // 3. Seed initial Projects cleanly by slug
  for (const projectData of DEFAULT_PROJECTS) {
    await ProjectModel.findOneAndUpdate(
      { slug: projectData.slug },
      { $setOnInsert: projectData },
      { upsert: true, new: true }
    );
  }

  // 4. Bootstrap initial Admin account when configured via environment variables
  if (env.bootstrapAdminEmail && env.bootstrapAdminPassword) {
    const existingAdmin = await UserModel.findOne({ email: env.bootstrapAdminEmail });
    if (!existingAdmin) {
      const passwordHash = await hashPassword(env.bootstrapAdminPassword);
      await UserModel.create({
        fullName: env.bootstrapAdminName,
        email: env.bootstrapAdminEmail,
        passwordHash,
        role: "admin",
        status: "active",
      });
      console.log(`[Seed] Created bootstrap admin account: ${env.bootstrapAdminEmail}`);
    } else {
      console.log(`[Seed] Bootstrap admin already exists: ${env.bootstrapAdminEmail}`);
    }
  } else {
    console.log(
      "[Seed] Set BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD in .env to create the initial admin user."
    );
  }

  console.log("[Seed] HomeConfig, default events, and default projects verified in MongoDB.");
  await disconnectDatabase();
}

seedDatabase().catch(async (err) => {
  console.error("[Seed] Failed:", err);
  await disconnectDatabase();
  process.exit(1);
});
