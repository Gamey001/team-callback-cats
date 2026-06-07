/**
 * Seeds two demo accounts (a pet owner and a pet sitter), a demo pet, and a
 * sample AI check-in so the "Owner demo" / "Sitter demo" login buttons work
 * out of the box. Runs on server startup and is idempotent — existing records
 * are left in place.
 *
 * The credentials here MUST match the ones used by the demo buttons in
 * client/src/helpers/LoginAndSignup/useLoginAndSignup.tsx.
 */
const User = require("../models/User");
const Pet = require("../models/Pet");
const CheckIn = require("../models/CheckIn");

const DEMO_OWNER = {
  username: "demo_owner",
  email: "demo.owner@smartsitter.app",
  password: "demo123456",
  firstName: "Olivia",
  lastName: "Owner",
  location: "Toronto, ON",
  profilePic: "/seed/owner.jpeg",
  description: "Demo pet owner account.",
  available: false,
};

const DEMO_SITTER = {
  username: "demo_sitter",
  email: "demo.sitter@smartsitter.app",
  password: "demo123456",
  firstName: "Sam",
  lastName: "Sitter",
  location: "Toronto, ON",
  profilePic: "/seed/sitter.jpeg",
  description:
    "Experienced, calm dog sitter. Great with high-energy puppies, daily walks, " +
    "and sticking to feeding schedules. Fenced yard and flexible hours.",
  available: true,
  availabilityHour: 8,
};

// Pre-baked analysis so the demo shows AI content without calling OpenAI at boot
// (the seed photo is a local URL OpenAI can't reach in dev).
const DEMO_PET_ANALYSIS = {
  breed: "Golden Retriever (puppy)",
  characteristics: ["Friendly", "Playful", "Eager to please", "Social"],
  energyLevel: "high",
  careRequirements: [
    "2-3 walks per day",
    "Frequent play and mental stimulation",
    "Consistent potty/training schedule",
    "Not left alone for long periods",
  ],
  grooming: "Regular brushing 2-3x/week; sheds moderately.",
  diet: "High-quality puppy food, measured portions 3x/day.",
  recommendedSitterTraits: [
    "Active and energetic",
    "Experience with puppies",
    "Has a yard or nearby park",
    "Patient with training",
  ],
  summary:
    "A high-energy Golden Retriever puppy who thrives on activity, companionship, " +
    "and routine. Best matched with an active sitter experienced with young dogs.",
};

const DEMO_CHECKIN_REPORT = {
  mood: "Happy and playful",
  activities: ["Morning walk", "Fetch in the yard", "Afternoon nap", "Dinner on schedule"],
  wellbeing: "Eating well, energetic, and very affectionate.",
  summary:
    "Buddy had a wonderful day! We started with a long morning walk, played plenty " +
    "of fetch, and he napped happily in the afternoon. Ate every meal on time — a " +
    "very good boy.",
};

// Create a user with the password hook running (so it gets hashed), or return
// the existing one. Also keeps demo profile fields fresh on each boot.
const upsertUser = async (data) => {
  let user = await User.findOne({ email: data.email });
  if (!user) {
    user = new User(data); // triggers pre-save password hashing
    await user.save();
    return user;
  }
  // Keep demo profile details up to date (but never touch the password).
  const { password, ...rest } = data;
  Object.assign(user, rest);
  await user.save();
  return user;
};

const seedDemoData = async () => {
  try {
    const owner = await upsertUser(DEMO_OWNER);
    const sitter = await upsertUser(DEMO_SITTER);

    let pet = await Pet.findOne({ ownerId: owner._id, name: "Buddy" });
    if (!pet) {
      pet = await Pet.create({
        ownerId: owner._id,
        name: "Buddy",
        breed: "Golden Retriever",
        needs: "High-energy puppy. Needs lots of walks, play, and a consistent routine.",
        photoUrl: "/seed/pet.jpeg",
        location: "Toronto, ON",
        analysis: DEMO_PET_ANALYSIS,
      });
    }

    const existingCheckIn = await CheckIn.findOne({ petId: pet._id, sitterId: sitter._id });
    if (!existingCheckIn) {
      await CheckIn.create({
        petId: pet._id,
        sitterId: sitter._id,
        notes: "Long morning walk, lots of fetch, napped well, ate all meals.",
        photoUrls: ["/seed/pet.jpeg"],
        aiReport: DEMO_CHECKIN_REPORT,
      });
    }

    console.log("Demo data seeded (owner + sitter + pet + check-in)".green);
  } catch (err) {
    console.log(`Demo seed skipped: ${err.message}`.yellow);
  }
};

module.exports = { seedDemoData, DEMO_OWNER, DEMO_SITTER };
