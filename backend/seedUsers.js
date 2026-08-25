require("dotenv").config();

const mongoose = require("mongoose");
const User = require("./models/userModel");

const dummyUsers = Array.from({ length: 20 }, (_, index) => {
  const number = String(index + 1).padStart(2, "0");
  const profiles = [
    {
      skills: ["JavaScript", "React"],
      wantToLearn: ["UI Design", "Figma"],
      bio: "Frontend developer looking to exchange practical skills.",
    },
    {
      skills: ["Python", "Data Analysis"],
      wantToLearn: ["Node.js", "MongoDB"],
      bio: "Enjoys learning through small projects and pair sessions.",
    },
    {
      skills: ["UI Design", "Figma"],
      wantToLearn: ["JavaScript", "React"],
      bio: "Designer interested in building better product experiences.",
    },
    {
      skills: ["Node.js", "MongoDB"],
      wantToLearn: ["Python", "Data Analysis"],
      bio: "Backend enthusiast who likes sharing development workflows.",
    },
  ];
  const profile = profiles[index % profiles.length];

  return {
    name: `Demo User ${number}`,
    email: `dummy${number}@skillswap.test`,
    password: "Password123!",
    ...profile,
  };
});

const seedUsers = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not set in backend/.env");
  }

  await mongoose.connect(process.env.MONGO_URI);

  let created = 0;
  let existing = 0;

  for (const userData of dummyUsers) {
    const user = await User.findOne({ email: userData.email });
    if (user) {
      existing += 1;
      continue;
    }

    await User.create(userData);
    created += 1;
  }

  console.log(`Dummy users ready: ${created} created, ${existing} already existed.`);
  console.log("Login password for all dummy users: Password123!");
};

seedUsers()
  .catch((error) => {
    console.error(`Failed to seed dummy users: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
