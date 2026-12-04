import HouseHold from "../models/houseHoldModel.js";

export const getOrCreateHousehold = async (user) => {
  return HouseHold.findOneAndUpdate(
    { owner: user._id },
    {
      $setOnInsert: {
        name: `${user.username}-ийн гэр`,
        owner: user._id,
        members: [user._id],
      },
    },
    { upsert: true, new: true }
  );
};
